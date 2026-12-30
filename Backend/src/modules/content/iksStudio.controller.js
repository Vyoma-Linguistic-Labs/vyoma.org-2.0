import { isDeepStrictEqual } from 'node:util';
import { ContentModel } from './content.model.js';
import { ContentRevisionModel } from './contentRevision.model.js';
import { sendSuccess, ApiError } from '../../utils/apiResponse.js';
import { recordAudit } from '../audit/audit.service.js';
import { invalidatePublicContentCache } from './publicContentCache.js';
import { invalidateOptimizationCache } from '../../middleware/optimizationEngine.js';
import { notifySeoSyncForContentType } from '../seo/seoSync.service.js';
import { pruneOldRevisions } from './content.admin.controller.js';
import { publishWithRevision, operationPushUpdate, VISIBLE_REVISION_FILTER } from './contentConcurrency.js';
import { twinBaselineForPublish } from './publicContentTwins.js';
import {
  IKS_SECTIONS,
  IKS_SECTION_KEYS,
  extractIksSectionFromData,
  normalizeAndValidateIksPayload,
  buildIksSectionFieldMap,
} from './iksStudio.js';

const AUTHORITATIVE_TYPE = 'pages/media';
const LEGACY_TWIN_TYPE = 'media';

function assertValidSection(section) {
  if (!IKS_SECTIONS.includes(section)) {
    throw new ApiError(404, 'IKS_SECTION_NOT_FOUND', `Unknown IKS section "${section}".`);
  }
}

function actorOf(req) {
  return { _id: req.user.id, email: req.user.email };
}

function hasAnyKey(obj, keys) {
  return obj && typeof obj === 'object' && keys.some((k) => Object.prototype.hasOwnProperty.call(obj, k));
}

function pickSectionKeys(section, obj) {
  if (!obj || typeof obj !== 'object') return {};
  const out = {};
  for (const field of Object.values(IKS_SECTION_KEYS[section])) {
    if (Object.prototype.hasOwnProperty.call(obj, field)) out[field] = obj[field];
  }
  return out;
}

async function loadDocs() {
  const [sourceDoc, legacyDoc] = await Promise.all([
    ContentModel.findOne({ type: AUTHORITATIVE_TYPE }).lean(),
    ContentModel.findOne({ type: LEGACY_TWIN_TYPE }).lean(),
  ]);
  return { sourceDoc, legacyDoc };
}

function buildSectionResponse(section, sourceDoc, legacyDoc, revisions = []) {
  const keyValues = Object.values(IKS_SECTION_KEYS[section]);
  const publishedSource =
    hasAnyKey(sourceDoc?.data, keyValues)
      ? sourceDoc.data
      : hasAnyKey(legacyDoc?.data, keyValues)
        ? legacyDoc.data
        : {};
  const draftSource =
    hasAnyKey(sourceDoc?.draftData, keyValues)
      ? sourceDoc.draftData
      : publishedSource;

  const published = extractIksSectionFromData(section, publishedSource);
  const draft = extractIksSectionFromData(section, draftSource);
  const hasUnpublishedDraft =
    Boolean(sourceDoc?.draftData) &&
    hasAnyKey(sourceDoc.draftData, keyValues) &&
    !isDeepStrictEqual(pickSectionKeys(section, draftSource), pickSectionKeys(section, publishedSource));

  return {
    section,
    status: sourceDoc?.status || legacyDoc?.status || 'published',
    hasUnpublishedDraft,
    draft,
    published,
    updatedAt: sourceDoc?.updatedAt || legacyDoc?.updatedAt || null,
    revisions: revisions.map((r) => ({
      _id: r._id,
      version: r.version,
      action: r.action,
      publishedByEmail: r.publishedByEmail,
      createdAt: r.createdAt,
    })),
  };
}

function invalidateBothMediaCaches() {
  invalidatePublicContentCache(AUTHORITATIVE_TYPE);
  invalidatePublicContentCache(LEGACY_TWIN_TYPE);
  invalidateOptimizationCache(`/public/${AUTHORITATIVE_TYPE}`);
  invalidateOptimizationCache(`/public/${LEGACY_TWIN_TYPE}`);
  notifySeoSyncForContentType(AUTHORITATIVE_TYPE);
}

// GET /api/v1/admin/iks-studio/:section
export async function getIksSection(req, res, next) {
  try {
    const { section } = req.params;
    assertValidSection(section);

    const [{ sourceDoc, legacyDoc }, revisions] = await Promise.all([
      loadDocs(),
      ContentRevisionModel.find({ contentType: AUTHORITATIVE_TYPE, ...VISIBLE_REVISION_FILTER })
        .sort({ version: -1 })
        .limit(12)
        .lean(),
    ]);

    return sendSuccess(res, buildSectionResponse(section, sourceDoc, legacyDoc, revisions));
  } catch (err) {
    next(err);
  }
}

// PUT /api/v1/admin/iks-studio/:section/draft
export async function saveIksSectionDraft(req, res, next) {
  try {
    const { section } = req.params;
    assertValidSection(section);

    const normalized = normalizeAndValidateIksPayload(section, req.body);
    const fieldMap = buildIksSectionFieldMap(section, normalized);
    const { sourceDoc, legacyDoc } = await loadDocs();

    const basePublished =
      sourceDoc?.data && typeof sourceDoc.data === 'object'
        ? sourceDoc.data
        : legacyDoc?.data && typeof legacyDoc.data === 'object'
          ? legacyDoc.data
          : {};
    const baseDraft =
      sourceDoc?.draftData && typeof sourceDoc.draftData === 'object'
        ? sourceDoc.draftData
        : basePublished;

    const nextDraft = { ...baseDraft, ...fieldMap };

    if (sourceDoc) {
      await ContentModel.updateOne(
        { _id: sourceDoc._id },
        { $set: { draftData: nextDraft, updatedAt: new Date() } }
      );
    } else {
      await ContentModel.create({
        type: AUTHORITATIVE_TYPE,
        data: Object.keys(basePublished).length ? basePublished : null,
        draftData: nextDraft,
        status: Object.keys(basePublished).length ? 'published' : 'draft',
      });
    }

    await recordAudit({
      actor: actorOf(req),
      action: 'iks_studio.draft_saved',
      targetType: 'Content',
      targetId: `${AUTHORITATIVE_TYPE}:${section}`,
      details: {
        section,
        blockCount: normalized.blocks.length,
        categoryCount: normalized.categories.length,
      },
      req,
    });

    const refreshed = await loadDocs();
    return sendSuccess(res, buildSectionResponse(section, refreshed.sourceDoc, refreshed.legacyDoc));
  } catch (err) {
    next(err);
  }
}

// POST /api/v1/admin/iks-studio/:section/publish
// Accepts an optional full payload (one-click "Publish Live" from the Page Builder),
// or publishes whatever is currently in the draft when no body is sent.
export async function publishIksSection(req, res, next) {
  try {
    const { section } = req.params;
    assertValidSection(section);

    let { sourceDoc, legacyDoc } = await loadDocs();
    const basePublished =
      sourceDoc?.data && typeof sourceDoc.data === 'object'
        ? sourceDoc.data
        : legacyDoc?.data && typeof legacyDoc.data === 'object'
          ? legacyDoc.data
          : {};

    let fieldMap;
    if (req.body && Object.keys(req.body).length > 0) {
      const normalized = normalizeAndValidateIksPayload(section, req.body);
      fieldMap = buildIksSectionFieldMap(section, normalized);
    } else {
      const workingSource =
        sourceDoc?.draftData && typeof sourceDoc.draftData === 'object'
          ? sourceDoc.draftData
          : basePublished;
      const extracted = extractIksSectionFromData(section, workingSource);
      const normalized = normalizeAndValidateIksPayload(section, extracted);
      fieldMap = buildIksSectionFieldMap(section, normalized);
    }

    if (!sourceDoc) {
      sourceDoc = await ContentModel.create({
        type: AUTHORITATIVE_TYPE,
        data: basePublished,
        draftData: { ...basePublished, ...fieldMap },
        status: 'published',
      });
      sourceDoc = sourceDoc.toObject();
    }

    const nextData = { ...basePublished, ...fieldMap };
    let nextDraftData = null;
    if (sourceDoc.draftData && typeof sourceDoc.draftData === 'object') {
      const mergedDraft = { ...sourceDoc.draftData, ...fieldMap };
      if (!isDeepStrictEqual(mergedDraft, nextData)) {
        nextDraftData = mergedDraft;
      }
    }

    const twinBaseline = await twinBaselineForPublish(AUTHORITATIVE_TYPE);
    const outcome = await publishWithRevision({
      contentId: sourceDoc._id,
      contentType: AUTHORITATIVE_TYPE,
      revisionFields: {
        data: nextData,
        action: 'publish',
        publishedBy: req.user.id,
        publishedByEmail: req.user.email,
      },
      applyContentWrite: async (operationId, fence) =>
        (
          await ContentModel.collection.updateOne(
            { _id: sourceDoc._id, ...fence },
            {
              $set: {
                data: nextData,
                draftData: nextDraftData,
                status: 'published',
                updatedAt: new Date(),
                ...(twinBaseline ? { publicTwinBaseline: twinBaseline } : {}),
              },
              ...operationPushUpdate(operationId),
            }
          )
        ).matchedCount === 1,
    });

    if (!outcome) {
      throw new ApiError(409, 'CONTENT_CONFLICT', 'Content changed while publishing. Please reload and try again.');
    }

    // Keep the legacy 'media' twin's IKS keys in sync when the twin document
    // already exists so readers of either 'pages/media' or 'media' see updates
    // immediately without creating an incomplete partial 'media' document.
    if (legacyDoc) {
      const dotSet = Object.fromEntries(Object.entries(fieldMap).map(([k, v]) => [`data.${k}`, v]));
      await ContentModel.updateOne(
        { _id: legacyDoc._id },
        { $set: { ...dotSet, updatedAt: new Date() } }
      );
    }

    await pruneOldRevisions(AUTHORITATIVE_TYPE);
    await recordAudit({
      actor: actorOf(req),
      action: 'iks_studio.published',
      targetType: 'Content',
      targetId: `${AUTHORITATIVE_TYPE}:${section}`,
      details: { section, version: outcome.version },
      req,
    });

    invalidateBothMediaCaches();

    const [{ sourceDoc: freshSource, legacyDoc: freshLegacy }, revisions] = await Promise.all([
      loadDocs(),
      ContentRevisionModel.find({ contentType: AUTHORITATIVE_TYPE, ...VISIBLE_REVISION_FILTER })
        .sort({ version: -1 })
        .limit(12)
        .lean(),
    ]);

    return sendSuccess(res, buildSectionResponse(section, freshSource, freshLegacy, revisions));
  } catch (err) {
    next(err);
  }
}

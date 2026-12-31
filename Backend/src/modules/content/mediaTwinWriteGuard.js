import { ContentModel } from './content.model.js';
import { ContentRevisionModel } from './contentRevision.model.js';
import { PUBLIC_TWINS, twinFingerprint, classifyTwin } from './publicContentTwins.js';
import { ApiError } from '../../utils/apiResponse.js';

// Write protection for the legacy public twin 'media' (CMS-006 follow-up).
//
// 'pages/media' is the AUTHORITATIVE Media record. 'media' is a legacy twin
// that the dedicated editors (Events, Gallery, Newsletter, Press,
// Testimonials via Frontend/lib/useContentEditor.js) keep in step by
// mirroring every core write to 'pages/media' onto 'media' AFTER the
// 'pages/media' write has succeeded, always with the 'pages/media' data
// itself. A direct admin HTTP write to 'media' is therefore accepted only
// when it is such a faithful mirror; anything else would be an independent
// legacy edit and is refused with 409 MEDIA_TWIN_READ_ONLY.
//
// This guard is applied only by the core admin HTTP handlers
// (content.admin.controller.js). Server-internal writers that use the model
// directly (IKS Studio sync, migration/seed scripts, the malware scanner)
// are unaffected. Department roles can never target 'media' at all
// (departmentScopes.js lists it as core-only).
//
// Rules, evaluated against the state of 'pages/media' when the 'media'
// request arrives (the mirror always follows the authoritative write):
//   draft PUT   data equals pages/media's current draft or published data,
//               or one of its committed revisions, or its current draft
//               apart from sections holding a pending department change
//               (a department draft save that landed between the editor's
//               primary save and its mirror);
//   publish     the data that would go live equals pages/media's published
//               data or one of its committed revisions (a department or
//               other publish that landed between the editor's primary
//               publish and its twin publish leaves the twin an "old
//               mirror", which the public resolver already serves from
//               pages/media). Never pages/media's unpublished draft: that
//               would publish draft content through the twin;
//   restore     same rule as publish, for the revision's data;
//   unpublish   only after pages/media itself has been unpublished.
//
// Divergence is never repaired here. If 'media' currently holds published
// values that never existed in 'pages/media' (state 'conflict' in
// publicContentTwins.js), a publish/restore that would replace them is
// refused with 409 MEDIA_TWIN_DIVERGED and nothing is copied, overwritten
// or deleted; the existing reconciliation report describes the divergence
// for a core administrator, and reconciliation is a separate approved action.
// Draft mirroring stays allowed (a draft is never public), so the dedicated
// editors keep saving normally.

export const MEDIA_TWIN_READ_ONLY = 'MEDIA_TWIN_READ_ONLY';
export const MEDIA_TWIN_DIVERGED = 'MEDIA_TWIN_DIVERGED';
export const MEDIA_TWIN_READ_ONLY_MESSAGE =
  "The Media content is managed through its dedicated editors (Events, Gallery, Newsletter, Press, Testimonials, What Sanskrit?, Where IKS). Direct edits to the legacy 'media' record are disabled.";
export const MEDIA_TWIN_DIVERGED_MESSAGE =
  "The legacy 'media' record holds published changes that were never made in the authoritative Media record, so it was not overwritten. The authoritative Media record is saved; a core administrator must review the Media reconciliation report before the legacy record is updated.";

const HISTORY_LIMIT = 50;
const VISIBLE_REVISION_FILTER = Object.freeze({ state: { $nin: ['pending', 'abandoned'] } });

export function isGuardedTwin(type) {
  return Object.prototype.hasOwnProperty.call(PUBLIC_TWINS, type);
}

// Compare the way the data travels: the editor receives the authoritative
// record as JSON and sends it back as JSON (Dates become ISO strings,
// ObjectIds hex strings, undefined members disappear), and key order is
// irrelevant (twinFingerprint is canonical).
function jsonNormalized(value) {
  if (value === undefined || value === null) return null;
  return JSON.parse(JSON.stringify(value));
}
function fingerprint(value) {
  return twinFingerprint(jsonNormalized(value));
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function readOnlyError(twinType, reason) {
  return new ApiError(409, MEDIA_TWIN_READ_ONLY, MEDIA_TWIN_READ_ONLY_MESSAGE, { reason, authoritativeType: PUBLIC_TWINS[twinType] });
}

async function loadSource(twinType) {
  return ContentModel.findOne({ type: PUBLIC_TWINS[twinType] }, { data: 1, draftData: 1, status: 1, draftSectionMeta: 1, publicTwinBaseline: 1 }).lean();
}

async function matchesCommittedRevision(sourceType, target) {
  const history = await ContentRevisionModel.find({ contentType: sourceType, ...VISIBLE_REVISION_FILTER }, { data: 1 })
    .sort({ version: -1 })
    .limit(HISTORY_LIMIT)
    .lean();
  return history.some((rev) => fingerprint(rev.data) === target);
}

// The source draft equals `candidate` except in sections that hold a pending
// department change (recorded in draftSectionMeta by a department save).
function equalsDraftApartFromPendingSections(source, candidate) {
  const pending = isPlainObject(source.draftSectionMeta) ? Object.keys(source.draftSectionMeta) : [];
  if (!pending.length || !isPlainObject(source.draftData) || !isPlainObject(candidate)) return false;
  const draft = jsonNormalized(source.draftData);
  const incoming = jsonNormalized(candidate);
  const keys = new Set([...Object.keys(draft), ...Object.keys(incoming)]);
  for (const key of keys) {
    if (pending.includes(key)) continue;
    if (twinFingerprint(draft[key] ?? null) !== twinFingerprint(incoming[key] ?? null)) return false;
  }
  return true;
}

// Draft PUT to the twin: `data` is the incoming draft.
export async function assertTwinDraftMirror(twinType, data) {
  if (!isGuardedTwin(twinType)) return;
  const source = await loadSource(twinType);
  if (!source) throw readOnlyError(twinType, 'authoritative-missing');
  const target = fingerprint(data);
  if (source.draftData != null && fingerprint(source.draftData) === target) return;
  if (source.data != null && fingerprint(source.data) === target) return;
  if (equalsDraftApartFromPendingSections(source, data)) return;
  if (await matchesCommittedRevision(PUBLIC_TWINS[twinType], target)) return;
  throw readOnlyError(twinType, 'not-a-mirror');
}

// Publish or restore of the twin: `nextData` is what would go live, `twinDoc`
// the twin as read by the handler (its published data may be replaced only
// when it is not an independent edit).
export async function assertTwinPublishMirror(twinType, nextData, twinDoc) {
  if (!isGuardedTwin(twinType)) return;
  const sourceType = PUBLIC_TWINS[twinType];
  const source = await loadSource(twinType);
  if (!source) throw readOnlyError(twinType, 'authoritative-missing');
  const target = fingerprint(nextData);
  const mirrorsSource =
    (source.data != null && fingerprint(source.data) === target) || (await matchesCommittedRevision(sourceType, target));
  if (!mirrorsSource) throw readOnlyError(twinType, 'not-a-mirror');
  // Never replace an independent legacy edit (report only; no repair).
  if (twinDoc && twinDoc.data != null && fingerprint(twinDoc.data) !== target) {
    const state = await classifyTwin(sourceType, twinDoc, source);
    if (state === 'conflict') {
      throw new ApiError(409, MEDIA_TWIN_DIVERGED, MEDIA_TWIN_DIVERGED_MESSAGE, { reason: 'legacy-diverged', authoritativeType: sourceType });
    }
  }
}

// Unpublish of the twin: only following the authoritative record.
export async function assertTwinUnpublishMirror(twinType) {
  if (!isGuardedTwin(twinType)) return;
  const source = await loadSource(twinType);
  if (!source || source.status !== 'draft') throw readOnlyError(twinType, 'authoritative-published');
}

import crypto from 'node:crypto';
import path from 'node:path';
import { ApiError } from '../../utils/apiResponse.js';
import { matchesDeclaredFileType } from '../media/fileSignature.js';

export const RESUME_MAX_BYTES = 2.5 * 1024 * 1024; // 2.5 MB decoded (~3.35 MB base64)
export const ALLOWED_RESUME_MIME_TYPES = Object.freeze([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);
const EXT_BY_MIME = Object.freeze({
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
});

export function sanitizeResumeFilename(rawName, mimeType) {
  const fallback = `resume${EXT_BY_MIME[mimeType] || '.pdf'}`;
  if (typeof rawName !== 'string' || !rawName.trim()) return fallback;
  const base = path.basename(rawName.trim()).replace(/[\x00-\x1f\x7f"\\/:*?<>|]/g, '_');
  if (!base || base === '.' || base === '..') return fallback;
  return base.slice(0, 150);
}

export function parseAndValidateResume(rawResume) {
  if (!rawResume || typeof rawResume !== 'object' || Array.isArray(rawResume)) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Invalid resume upload.', { resume: 'Invalid resume file.' });
  }
  const { filename, mimeType, contentBase64 } = rawResume;
  if (typeof mimeType !== 'string' || !ALLOWED_RESUME_MIME_TYPES.includes(mimeType)) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Resume must be a PDF, DOC, or DOCX file.', {
      resume: 'Only PDF, DOC, and DOCX files are allowed.',
    });
  }
  if (typeof filename === 'string' && filename.trim()) {
    const ext = path.extname(filename.trim()).toLowerCase();
    if (ext && !ALLOWED_EXTENSIONS.has(ext)) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Resume file extension must be .pdf, .doc, or .docx.', {
        resume: 'Only PDF, DOC, and DOCX files are allowed.',
      });
    }
  }
  if (typeof contentBase64 !== 'string' || !contentBase64.trim()) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Resume file content is required.', { resume: 'Resume file is empty.' });
  }

  // Strip optional data URI prefix cleanly if supplied.
  const base64Clean = contentBase64.replace(/^data:[^;]+;base64,/i, '').replace(/\s+/g, '');
  if (!base64Clean || !/^[A-Za-z0-9+/=]+$/.test(base64Clean)) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Resume file encoding is invalid.', { resume: 'Invalid resume encoding.' });
  }

  const buffer = Buffer.from(base64Clean, 'base64');
  if (!buffer.length) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Resume file is empty.', { resume: 'Resume file is empty.' });
  }
  if (buffer.length > RESUME_MAX_BYTES) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Resume file must be 2.5 MB or smaller.', {
      resume: 'Resume file must be 2.5 MB or smaller.',
    });
  }

  if (!matchesDeclaredFileType(mimeType, buffer)) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Uploaded file content does not match a valid PDF or Word document.', {
      resume: 'Uploaded file does not appear to be a valid PDF, DOC, or DOCX.',
    });
  }

  return {
    buffer,
    filename: sanitizeResumeFilename(filename, mimeType),
    mimeType,
    sizeBytes: buffer.length,
    sha256: crypto.createHash('sha256').update(buffer).digest('hex'),
  };
}

// Pure helpers for Career / Job Application fields in ContactForm & ContactPageForm.
// Kept JSX-free so it can be unit-tested with node --test.

export const RESUME_MAX_BYTES = Math.round(2.5 * 1024 * 1024); // 2.5 MB
export const ALLOWED_RESUME_EXTENSIONS = Object.freeze(['.pdf', '.doc', '.docx']);
export const ALLOWED_RESUME_MIME_TYPES = Object.freeze([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const MIME_BY_EXT = Object.freeze({
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
});

export function isCareerApplicationTopic(topic) {
  const s = String(topic || '').trim().toLowerCase();
  return s.startsWith('careers') || s.startsWith('internship');
}

export function extractRoleFromSubject(subject) {
  const raw = String(subject || '').trim();
  if (/^Careers:\s*/i.test(raw)) return raw.replace(/^Careers:\s*/i, '').trim();
  if (/^Internships\s*-\s*/i.test(raw)) return raw.replace(/^Internships\s*-\s*/i, '').trim();
  return '';
}

export function buildAppliedRoleOptions(careerRoles = [], preselectedRole = '') {
  const list = [];
  const seen = new Set();
  for (const r of [preselectedRole, ...(Array.isArray(careerRoles) ? careerRoles : [])]) {
    const clean = typeof r === 'string' ? r.trim() : '';
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    list.push(clean);
  }
  return list;
}

export function extensionOfFilename(name) {
  const str = String(name || '').trim().toLowerCase();
  const idx = str.lastIndexOf('.');
  return idx >= 0 ? str.slice(idx) : '';
}

export function inferResumeMimeType(file) {
  if (file?.type && ALLOWED_RESUME_MIME_TYPES.includes(file.type)) return file.type;
  const ext = extensionOfFilename(file?.name);
  return MIME_BY_EXT[ext] || '';
}

export function validateResumeFileMeta(file) {
  if (!file) return null;
  const ext = extensionOfFilename(file.name);
  const mime = inferResumeMimeType(file);
  if (!ALLOWED_RESUME_EXTENSIONS.includes(ext) && !ALLOWED_RESUME_MIME_TYPES.includes(mime)) {
    return 'Please upload a PDF, DOC, or DOCX resume.';
  }
  if (!mime) {
    return 'Please upload a PDF, DOC, or DOCX resume.';
  }
  if (typeof file.size === 'number' && file.size <= 0) {
    return 'The selected file is empty.';
  }
  if (typeof file.size === 'number' && file.size > RESUME_MAX_BYTES) {
    return 'Resume must be 2.5 MB or smaller.';
  }
  return null;
}

export function formatFileSize(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return '0 KB';
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function readResumeAsPayload(file) {
  return new Promise((resolve, reject) => {
    const err = validateResumeFileMeta(file);
    if (err) {
      reject(new Error(err));
      return;
    }
    const mimeType = inferResumeMimeType(file);
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      const contentBase64 = comma >= 0 ? result.slice(comma + 1) : result;
      resolve({
        filename: file.name,
        mimeType,
        sizeBytes: file.size,
        contentBase64,
      });
    };
    reader.onerror = () => reject(new Error('Could not read the selected resume file.'));
    reader.readAsDataURL(file);
  });
}

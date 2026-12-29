// Inspects a .docx (ZIP) archive BEFORE it is handed to mammoth, so an
// oversized or malicious upload ("zip bomb", damaged or disguised archive)
// is refused without ever being expanded in full. No dependencies: the ZIP
// central directory is read with DataView and every entry is inflated with
// the platform's DecompressionStream, stopping as soon as a cap is exceeded.
// The declared sizes in a ZIP can lie, so the ACTUAL inflated size of every
// entry is measured and must match its declared size.
export const DOCX_LIMITS = Object.freeze({
  maxEntries: 1000,
  maxEntryBytes: 25 * 1024 * 1024, // largest single expanded part
  maxTotalBytes: 60 * 1024 * 1024, // whole expanded document
});

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_SIGNATURE = 0x02014b50;
const LOCAL_SIGNATURE = 0x04034b50;

export class DocxArchiveError extends Error {}

const fail = (message) => {
  throw new DocxArchiveError(message);
};

function findEndOfCentralDirectory(view) {
  // The record is 22 bytes plus an optional comment of up to 65535 bytes.
  const stop = Math.max(0, view.byteLength - 22 - 0xffff);
  for (let i = view.byteLength - 22; i >= stop; i -= 1) {
    if (view.getUint32(i, true) === EOCD_SIGNATURE) return i;
  }
  return -1;
}

export function readDocxDirectory(buffer, limits = DOCX_LIMITS) {
  const view = new DataView(buffer);
  if (view.byteLength < 22) fail('This file is not a valid .docx document (it may be damaged or renamed).');
  const eocd = findEndOfCentralDirectory(view);
  if (eocd < 0) fail('This file is not a valid .docx document (it may be damaged or renamed).');
  const disk = view.getUint16(eocd + 4, true);
  const cdDisk = view.getUint16(eocd + 6, true);
  const count = view.getUint16(eocd + 10, true);
  const cdSize = view.getUint32(eocd + 12, true);
  const cdOffset = view.getUint32(eocd + 16, true);
  if (disk !== 0 || cdDisk !== 0) fail('Split or multi-part archives are not supported.');
  if (count === 0xffff || cdOffset === 0xffffffff || cdSize === 0xffffffff) fail('This document is too large or uses an unsupported archive format.');
  if (count > limits.maxEntries) fail('This document contains too many parts to be imported safely.');
  if (cdOffset + cdSize > eocd) fail('This file is not a valid .docx document (it may be damaged or renamed).');

  const entries = [];
  let p = cdOffset;
  const decoder = new TextDecoder();
  for (let i = 0; i < count; i += 1) {
    if (p + 46 > view.byteLength || view.getUint32(p, true) !== CENTRAL_SIGNATURE) fail('This file is not a valid .docx document (it may be damaged or renamed).');
    const flags = view.getUint16(p + 8, true);
    const method = view.getUint16(p + 10, true);
    const compressedSize = view.getUint32(p + 20, true);
    const size = view.getUint32(p + 24, true);
    const nameLength = view.getUint16(p + 28, true);
    const extraLength = view.getUint16(p + 30, true);
    const commentLength = view.getUint16(p + 32, true);
    const localOffset = view.getUint32(p + 42, true);
    const name = decoder.decode(new Uint8Array(buffer, p + 46, nameLength));
    if (flags & 0x1) fail('Password-protected documents cannot be imported.');
    if (method !== 0 && method !== 8) fail('This document uses an unsupported compression method.');
    if (compressedSize === 0xffffffff || size === 0xffffffff || localOffset === 0xffffffff) fail('This document is too large or uses an unsupported archive format.');
    if (size > limits.maxEntryBytes) fail('This document is too large to import (a part expands beyond the safe limit).');
    entries.push({ name, method, compressedSize, size, localOffset });
    p += 46 + nameLength + extraLength + commentLength;
  }
  const names = new Set(entries.map((e) => e.name));
  if (!names.has('word/document.xml') || !names.has('[Content_Types].xml')) fail('This file is not a Word .docx document.');
  if (entries.reduce((sum, e) => sum + e.size, 0) > limits.maxTotalBytes) fail('This document is too large to import (it expands beyond the safe limit).');
  return entries;
}

async function inflatedLength(bytes, cap) {
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  let total = 0;
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const { done, value } = await reader.read();
    if (done) return total;
    total += value.byteLength;
    if (total > cap) {
      await reader.cancel().catch(() => {});
      return Infinity;
    }
  }
}

// Throws DocxArchiveError with an admin-readable message, or resolves with
// { entries, totalBytes } when the archive is safe to hand to mammoth.
export async function checkDocxArchive(buffer, limits = DOCX_LIMITS) {
  const entries = readDocxDirectory(buffer, limits);
  const view = new DataView(buffer);
  let totalBytes = 0;
  for (const entry of entries) {
    const at = entry.localOffset;
    if (at + 30 > view.byteLength || view.getUint32(at, true) !== LOCAL_SIGNATURE) fail('This file is not a valid .docx document (it may be damaged or renamed).');
    const start = at + 30 + view.getUint16(at + 26, true) + view.getUint16(at + 28, true);
    if (start + entry.compressedSize > view.byteLength) fail('This file is not a valid .docx document (it may be damaged or renamed).');
    const data = new Uint8Array(buffer, start, entry.compressedSize);
    const remaining = limits.maxTotalBytes - totalBytes;
    let actual;
    if (entry.method === 0) actual = entry.compressedSize;
    else {
      try {
        // eslint-disable-next-line no-await-in-loop
        actual = await inflatedLength(data, Math.min(limits.maxEntryBytes, remaining));
      } catch {
        fail('This .docx file is damaged and could not be read.');
      }
    }
    if (!Number.isFinite(actual)) fail('This document is too large to import (it expands beyond the safe limit).');
    if (actual !== entry.size) fail('This .docx file is damaged or has been tampered with (part sizes do not match).');
    totalBytes += actual;
  }
  return { entries: entries.length, totalBytes };
}

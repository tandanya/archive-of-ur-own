const FILE_CATEGORIES = {
  image: { label: 'Images', icon: 'Ì∂ºÔ∏è', mimes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'] },
  document: { label: 'Documents', icon: 'Ì≥Ñ', mimes: ['application/pdf', 'text/plain', 'text/markdown'] },
  writing: { label: 'Writing', icon: '‚úçÔ∏è', mimes: ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'] },
  other: { label: 'Other', icon: 'Ì≥¶', mimes: [] },
};

function detectCategory(mimeType) {
  for (const [key, cat] of Object.entries(FILE_CATEGORIES)) {
    if (cat.mimes.includes(mimeType)) return key;
  }
  return 'other';
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function getMaxUploadBytes() {
  return parseInt(process.env.MAX_UPLOAD_MB || '100') * 1024 * 1024;
}

module.exports = { FILE_CATEGORIES, detectCategory, formatBytes, getMaxUploadBytes };

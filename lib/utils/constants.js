const FILE_CATEGORIES = {
  image: {
    label: 'Images',
    icon: 'IMG',
    mimes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
  },
  video: {
    label: 'Video',
    icon: 'VID',
    mimes: ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime']
  },
  document: {
    label: 'Documents',
    icon: 'DOC',
    mimes: ['application/pdf', 'text/plain']
  },
  markdown: {
    label: 'Notes',
    icon: 'MD',
    mimes: ['text/markdown', 'text/x-markdown']
  },
  writing: {
    label: 'Writing',
    icon: 'TXT',
    mimes: ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  },
  other: {
    label: 'Other',
    icon: 'FILE',
    mimes: []
  },
};

function detectCategory(mimeType) {
  if (!mimeType) return 'other';
  for (const [key, cat] of Object.entries(FILE_CATEGORIES)) {
    if (cat.mimes.includes(mimeType)) return key;
  }
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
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
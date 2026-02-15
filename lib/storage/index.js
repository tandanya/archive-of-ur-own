const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = process.env.DATA_DIR || './data';
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

function toForwardSlash(p) {
  return p.replace(/\\/g, '/');
}

function ensureUserDirs(userId) {
  const userDir = path.join(UPLOADS_DIR, userId);
  fs.mkdirSync(path.join(userDir, 'vault'), { recursive: true });
  fs.mkdirSync(path.join(userDir, 'portfolio'), { recursive: true });
  return userDir;
}

async function saveFile(userId, buffer, originalName, visibility) {
  ensureUserDirs(userId);
  const ext = path.extname(originalName);
  const safeName = uuidv4() + ext;
  const subDir = visibility === 'public' ? 'portfolio' : 'vault';
  const relativePath = toForwardSlash(path.join('uploads', userId, subDir, safeName));
  const absolutePath = path.join(DATA_DIR, relativePath);
  fs.writeFileSync(absolutePath, buffer);
  return { relativePath, absolutePath, fileName: safeName, originalName, size: buffer.length };
}

function moveFile(relativePath, newVisibility) {
  const absolutePath = path.join(DATA_DIR, relativePath);
  if (!fs.existsSync(absolutePath)) throw new Error('File not found');
  const newRelativePath = relativePath.replace(
    /\/(vault|portfolio)\//,
    '/' + (newVisibility === 'public' ? 'portfolio' : 'vault') + '/'
  );
  const newAbsolutePath = path.join(DATA_DIR, newRelativePath);
  fs.mkdirSync(path.dirname(newAbsolutePath), { recursive: true });
  fs.renameSync(absolutePath, newAbsolutePath);
  return newRelativePath;
}

function deleteStoredFile(relativePath) {
  const absolutePath = path.join(DATA_DIR, relativePath);
  if (fs.existsSync(absolutePath)) { fs.unlinkSync(absolutePath); return true; }
  return false;
}

function readStoredFile(relativePath) {
  const absolutePath = path.join(DATA_DIR, relativePath);
  if (!fs.existsSync(absolutePath)) return null;
  return fs.readFileSync(absolutePath);
}

module.exports = { saveFile, moveFile, deleteStoredFile, readStoredFile };
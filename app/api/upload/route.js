import { NextResponse } from 'next/server';

export async function POST(request) {
  const { requireAuth, logAudit } = require('@/lib/auth/middleware');
  const { saveFile } = require('@/lib/storage/index');
  const { getDb } = require('@/lib/db/index');
  const { detectCategory, getMaxUploadBytes } = require('@/lib/utils/constants');
  const { v4: uuidv4 } = require('uuid');
  const path = require('path');

  try {
    let user;
    try { user = requireAuth(); } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const files = formData.getAll('files');
    const folderId = formData.get('folderId') || null;
    const visibility = formData.get('visibility') || 'private';

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    const maxSize = getMaxUploadBytes();
    const db = getDb();
    const results = [];
    const errors = [];

    for (const file of files) {
      try {
        if (file.size > maxSize) {
          errors.push({ name: file.name, error: 'Exceeds max size' });
          continue;
        }

        let mimeType = file.type;
        const ext = path.extname(file.name).toLowerCase();
        if (ext === '.md' || ext === '.markdown') {
          mimeType = 'text/markdown';
        }
        if (ext === '.mp4') mimeType = 'video/mp4';
        if (ext === '.webm') mimeType = 'video/webm';
        if (ext === '.ogg' || ext === '.ogv') mimeType = 'video/ogg';
        if (ext === '.mov') mimeType = 'video/quicktime';

        const buffer = Buffer.from(await file.arrayBuffer());
        const stored = await saveFile(user.id, buffer, file.name, visibility);
        const category = detectCategory(mimeType);
        const archiveId = uuidv4();

        db.prepare(
          'INSERT INTO archives (id, user_id, folder_id, title, file_path, file_name, file_type, mime_type, file_size, visibility) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(archiveId, user.id, folderId, file.name, stored.relativePath, stored.originalName, category, mimeType, file.size, visibility);

        results.push({ id: archiveId, title: file.name, fileType: category, mimeType: mimeType, fileSize: file.size, visibility });
        logAudit(user.id, 'FILE_UPLOAD', 'archive', archiveId, file.name);
      } catch (err) {
        console.error('Error uploading file:', file.name, err);
        errors.push({ name: file.name, error: err.message });
      }
    }

    return NextResponse.json({ uploaded: results, errors, total: results.length, failed: errors.length }, { status: 201 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed: ' + error.message }, { status: 500 });
  }
}
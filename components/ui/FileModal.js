'use client';
import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function FileModal({ archive, onClose }) {
  if (!archive) return null;

  const fileUrl = '/api/file/' + archive.file_path;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80" onClick={onClose}>
      <div className="relative max-w-5xl w-full max-h-[90vh] mx-4" onClick={e => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white text-sm hover:text-gray-300 z-10"
        >
          Close (Esc)
        </button>

        <div className="bg-white rounded-xl overflow-hidden shadow-2xl">
          <div className="max-h-[70vh] overflow-auto">
            <FullPreview
              fileUrl={fileUrl}
              mimeType={archive.mime_type}
              fileType={archive.file_type}
              title={archive.title}
            />
          </div>
          <div className="p-4 border-t border-gray-100">
            <h2 className="font-semibold text-lg text-gray-900">{archive.title}</h2>
            {archive.description && (
              <p className="text-sm text-gray-500 mt-1">{archive.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
              <span>{archive.file_type}</span>
              <span>{formatSize(archive.file_size)}</span>
              <span>{new Date(archive.created_at).toLocaleDateString()}</span>
              <span className={archive.visibility === 'public' ? 'text-green-600' : 'text-gray-500'}>
                {archive.visibility === 'public' ? 'Public' : 'Private'}
              </span>
              <a href={fileUrl} download={archive.file_name} className="text-violet-600 hover:underline ml-auto">
                Download
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FullPreview({ fileUrl, mimeType, fileType, title }) {
  if (mimeType && mimeType.startsWith('image/')) {
    return (
      <div className="flex items-center justify-center bg-gray-100 p-4">
        <img src={fileUrl} alt={title} className="max-w-full max-h-[60vh] object-contain" />
      </div>
    );
  }

  if (mimeType && mimeType.startsWith('video/')) {
    return (
      <div className="flex items-center justify-center bg-black p-2">
        <video controls autoPlay className="max-w-full max-h-[60vh]">
          <source src={fileUrl} type={mimeType} />
          Your browser does not support video.
        </video>
      </div>
    );
  }

  if (mimeType === 'text/markdown' || mimeType === 'text/x-markdown') {
    return <FullMarkdown url={fileUrl} />;
  }

  if (mimeType === 'text/plain') {
    return <FullText url={fileUrl} />;
  }

  if (mimeType === 'application/pdf') {
    return (
      <iframe src={fileUrl} className="w-full h-[60vh]" title={title} />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 bg-gray-50">
      <span className="text-4xl font-mono text-gray-300 mb-4">{fileType || 'FILE'}</span>
      <a href={fileUrl} download className="text-violet-600 hover:underline text-sm">Download file</a>
    </div>
  );
}

function FullMarkdown({ url }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(url).then(r => r.text()).then(text => { setContent(text); setLoading(false); }).catch(() => setLoading(false));
  }, [url]);

  if (loading) return <div className="p-8 text-center text-gray-400">Loading note...</div>;

  return (
    <div className="p-8 bg-amber-50 min-h-[300px]">
      <div className="prose prose-amber max-w-none
        prose-headings:text-amber-900
        prose-p:text-gray-700
        prose-a:text-violet-600
        prose-strong:text-amber-800
        prose-code:bg-amber-100 prose-code:px-1 prose-code:rounded
        prose-pre:bg-gray-800 prose-pre:text-gray-100 prose-pre:p-4 prose-pre:rounded-lg
        prose-blockquote:border-amber-300 prose-blockquote:text-gray-600
        prose-hr:border-amber-200
        prose-img:rounded-lg">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {content || '(empty note)'}
        </ReactMarkdown>
      </div>
    </div>
  );
}

function FullText({ url }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(url).then(r => r.text()).then(text => { setContent(text); setLoading(false); }).catch(() => setLoading(false));
  }, [url]);

  if (loading) return <div className="p-8 text-center text-gray-400">Loading...</div>;

  return (
    <pre className="p-8 text-sm text-gray-700 font-mono whitespace-pre-wrap bg-white min-h-[200px]">
      {content || '(empty file)'}
    </pre>
  );
}

function formatSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
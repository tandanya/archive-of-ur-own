'use client';
import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function FilePreview({ filePath, mimeType, fileType, title, size }) {
  const fileUrl = '/api/file/' + filePath;

  if (!filePath) {
    return <FallbackIcon fileType={fileType} />;
  }

  if (mimeType && mimeType.startsWith('image/')) {
    return <ImagePreview url={fileUrl} title={title} />;
  }

  if (mimeType && mimeType.startsWith('video/')) {
    return <VideoPreview url={fileUrl} mimeType={mimeType} />;
  }

  if (mimeType === 'text/markdown' || mimeType === 'text/x-markdown') {
    return <MarkdownPreview url={fileUrl} />;
  }

  if (mimeType === 'application/pdf') {
    return <PdfPreview url={fileUrl} />;
  }

  if (mimeType === 'text/plain') {
    return <TextPreview url={fileUrl} />;
  }

  return <FallbackIcon fileType={fileType} />;
}

function ImagePreview({ url, title }) {
  return (
    <img
      src={url}
      alt={title || 'Image'}
      className="w-full h-full object-cover"
      loading="lazy"
    />
  );
}

function VideoPreview({ url, mimeType }) {
  return (
    <div className="w-full h-full flex items-center justify-center bg-black">
      <video
        controls
        preload="metadata"
        className="max-w-full max-h-full"
      >
        <source src={url} type={mimeType} />
        Your browser does not support video playback.
      </video>
    </div>
  );
}

function MarkdownPreview({ url }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(url)
      .then(r => r.text())
      .then(text => { setContent(text); setLoading(false); })
      .catch(() => setLoading(false));
  }, [url]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50">
        <span className="text-gray-400 text-sm">Loading note...</span>
      </div>
    );
  }

  if (!content) {
    return <FallbackIcon fileType="markdown" />;
  }

  return (
    <div className="w-full h-full overflow-hidden bg-amber-50 border-l-4 border-amber-200">
      <div className="p-3 h-full overflow-y-auto">
        <div className="prose prose-sm prose-amber max-w-none
          prose-headings:text-amber-900 prose-headings:font-semibold prose-headings:mt-2 prose-headings:mb-1
          prose-p:text-gray-700 prose-p:text-xs prose-p:leading-relaxed prose-p:my-1
          prose-a:text-violet-600 prose-a:no-underline hover:prose-a:underline
          prose-strong:text-amber-800
          prose-code:text-xs prose-code:bg-amber-100 prose-code:px-1 prose-code:rounded
          prose-pre:bg-gray-800 prose-pre:text-gray-100 prose-pre:text-xs prose-pre:p-2 prose-pre:rounded
          prose-ul:text-xs prose-ul:my-1 prose-ol:text-xs prose-ol:my-1
          prose-li:my-0
          prose-blockquote:border-amber-300 prose-blockquote:text-gray-600 prose-blockquote:text-xs
          prose-hr:border-amber-200
          prose-img:rounded prose-img:max-h-32">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {content}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

function TextPreview({ url }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(url)
      .then(r => r.text())
      .then(text => { setContent(text); setLoading(false); })
      .catch(() => setLoading(false));
  }, [url]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50">
        <span className="text-gray-400 text-sm">Loading...</span>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-hidden bg-white">
      <pre className="p-3 text-xs text-gray-700 font-mono whitespace-pre-wrap h-full overflow-y-auto">
        {content || '(empty file)'}
      </pre>
    </div>
  );
}

function PdfPreview({ url }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-red-50">
      <span className="text-3xl mb-2">PDF</span>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-violet-600 hover:underline"
      >
        Open PDF
      </a>
    </div>
  );
}

function FallbackIcon({ fileType }) {
  const icons = {
    image: 'IMG',
    video: 'VID',
    document: 'DOC',
    markdown: 'MD',
    writing: 'TXT',
    other: 'FILE'
  };
  const colors = {
    image: 'bg-blue-50 text-blue-400',
    video: 'bg-purple-50 text-purple-400',
    document: 'bg-red-50 text-red-400',
    markdown: 'bg-amber-50 text-amber-400',
    writing: 'bg-green-50 text-green-400',
    other: 'bg-gray-50 text-gray-400'
  };
  return (
    <div className={'w-full h-full flex items-center justify-center ' + (colors[fileType] || colors.other)}>
      <span className="text-2xl font-mono">{icons[fileType] || icons.other}</span>
    </div>
  );
}
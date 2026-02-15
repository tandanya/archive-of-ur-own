'use client';
import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function cleanObsidianMarkdown(text) {
  var cleaned = text;
  cleaned = cleaned.replace(/#[\w\/-]+/g, function(match) {
    if (match.startsWith('#') && !match.startsWith('# ') && !match.startsWith('## ') && !match.startsWith('### ')) {
      if (/^#{1,6}\s/.test(match)) return match;
      return '<span class="inline-block bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 text-xs px-1.5 py-0.5 rounded-full">' + match + '</span>';
    }
    return match;
  });
  var LB = String.fromCharCode(91);
  var RB = String.fromCharCode(93);
  var embedPat = '!' + LB + LB + '([^' + RB + ']+)' + RB + RB;
  cleaned = cleaned.replace(new RegExp(embedPat, 'g'), function(match, filename) {
    return '*[embedded: ' + filename + ']*';
  });
  var aliasPat = LB + LB + '([^' + RB + '|]+)\\|([^' + RB + ']+)' + RB + RB;
  cleaned = cleaned.replace(new RegExp(aliasPat, 'g'), function(match, link, display) {
    return '**' + display + '**';
  });
  var linkPat = LB + LB + '([^' + RB + ']+)' + RB + RB;
  cleaned = cleaned.replace(new RegExp(linkPat, 'g'), function(match, link) {
    return '**' + link + '**';
  });
  return cleaned;
}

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
    return <PdfPreview url={fileUrl} title={title} />;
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
      .then(text => { setContent(cleanObsidianMarkdown(text)); setLoading(false); })
      .catch(() => setLoading(false));
  }, [url]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-amber-50 dark:bg-amber-900/20">
        <span className="text-gray-400 dark:text-gray-500 text-sm">Loading note...</span>
      </div>
    );
  }

  if (!content) {
    return <FallbackIcon fileType="markdown" />;
  }

  return (
    <div className="w-full h-full overflow-hidden bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-200 dark:border-amber-700">
      <div className="p-3 h-full overflow-y-auto">
        <div className="prose prose-sm prose-amber dark:prose-invert max-w-none
          prose-headings:text-amber-900 dark:prose-headings:text-amber-200 prose-headings:font-semibold prose-headings:mt-2 prose-headings:mb-1
          prose-p:text-gray-700 dark:prose-p:text-gray-300 prose-p:text-xs prose-p:leading-relaxed prose-p:my-1
          prose-a:text-violet-600 dark:prose-a:text-violet-400 prose-a:no-underline hover:prose-a:underline
          prose-strong:text-amber-800 dark:prose-strong:text-amber-300
          prose-code:text-xs prose-code:bg-amber-100 dark:prose-code:bg-amber-900/40 prose-code:px-1 prose-code:rounded
          prose-pre:bg-gray-800 dark:prose-pre:bg-gray-950 prose-pre:text-gray-100 prose-pre:text-xs prose-pre:p-2 prose-pre:rounded
          prose-ul:text-xs prose-ul:my-1 prose-ol:text-xs prose-ol:my-1
          prose-li:my-0
          prose-blockquote:border-amber-300 dark:prose-blockquote:border-amber-700 prose-blockquote:text-gray-600 dark:prose-blockquote:text-gray-400 prose-blockquote:text-xs
          prose-hr:border-amber-200 dark:prose-hr:border-amber-800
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
      <div className="w-full h-full flex items-center justify-center bg-gray-50 dark:bg-gray-800">
        <span className="text-gray-400 dark:text-gray-500 text-sm">Loading...</span>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-hidden bg-white dark:bg-gray-800">
      <pre className="p-3 text-xs text-gray-700 dark:text-gray-300 font-mono whitespace-pre-wrap h-full overflow-y-auto">
        {content || '(empty file)'}
      </pre>
    </div>
  );
}

function PdfPreview({ url, title }) {
  return (
    <div className="w-full h-full">
      <iframe
        src={url}
        title={title || 'PDF Preview'}
        className="w-full h-full min-h-[200px]"
        style={{ border: 'none' }}
      />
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
    image: 'bg-blue-50 dark:bg-blue-900/30 text-blue-400 dark:text-blue-300',
    video: 'bg-purple-50 dark:bg-purple-900/30 text-purple-400 dark:text-purple-300',
    document: 'bg-red-50 dark:bg-red-900/30 text-red-400 dark:text-red-300',
    markdown: 'bg-amber-50 dark:bg-amber-900/30 text-amber-400 dark:text-amber-300',
    writing: 'bg-green-50 dark:bg-green-900/30 text-green-400 dark:text-green-300',
    other: 'bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500'
  };
  return (
    <div className={'w-full h-full flex items-center justify-center ' + (colors[fileType] || colors.other)}>
      <span className="text-2xl font-mono">{icons[fileType] || icons.other}</span>
    </div>
  );
}
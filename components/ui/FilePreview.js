'use client';
import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function cleanObsidianMarkdown(text) {
  if (!text) return '';
  var result = '';
  var i = 0;
  while (i < text.length) {
    if (text[i] === '!' && text[i+1] === '[' && text[i+2] === '[') {
      var end = text.indexOf(']]', i + 3);
      if (end !== -1) {
        var inner = text.substring(i + 3, end);
        result += '*[embedded: ' + inner + ']*';
        i = end + 2;
        continue;
      }
    }
    if (text[i] === '[' && text[i+1] === '[') {
      var end2 = text.indexOf(']]', i + 2);
      if (end2 !== -1) {
        var inner2 = text.substring(i + 2, end2);
        var pipeIdx = inner2.indexOf('|');
        if (pipeIdx !== -1) {
          result += '**' + inner2.substring(pipeIdx + 1) + '**';
        } else {
          result += '**' + inner2 + '**';
        }
        i = end2 + 2;
        continue;
      }
    }
    result += text[i];
    i++;
  }
  return result;
}

function stripFrontmatter(text) {
  if (!text) return '';
  var trimmed = text.trim();
  if (trimmed.startsWith('---')) {
    var endIndex = trimmed.indexOf('---', 3);
    if (endIndex !== -1) {
      return trimmed.substring(endIndex + 3).trim();
    }
  }
  return trimmed;
}

export default function FilePreview({ filePath, mimeType, fileType, title, size }) {
  var fileUrl = '/api/file/' + filePath;

  if (!filePath) {
    return <FallbackIcon fileType={fileType} />;
  }

  if (mimeType && mimeType.startsWith('image/')) {
    return <ImagePreview url={fileUrl} title={title} />;
  }

  if (mimeType && mimeType.startsWith('video/')) {
    return <VideoPreview url={fileUrl} mimeType={mimeType} />;
  }

  if (mimeType && (mimeType.startsWith('text/markdown') || mimeType === 'text/x-markdown')) {
    return <MarkdownPreview url={fileUrl} />;
  }

  if (mimeType === 'application/pdf') {
    return <PdfPreview url={fileUrl} title={title} />;
  }

  if (mimeType && mimeType.startsWith('text/plain')) {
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
  var _s = useState(null), content = _s[0], setContent = _s[1];
  var _l = useState(true), loading = _l[0], setLoading = _l[1];
  var _e = useState(null), error = _e[0], setError = _e[1];

  useEffect(function() {
    setLoading(true);
    setError(null);
    setContent(null);
    fetch(url)
      .then(function(r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(function(text) {
        var processed = stripFrontmatter(text);
        processed = cleanObsidianMarkdown(processed);
        setContent(processed);
        setLoading(false);
      })
      .catch(function(err) {
        console.error('MD preview error:', err);
        setError(err.message);
        setLoading(false);
      });
  }, [url]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-amber-50 dark:bg-amber-900/20">
        <span className="text-gray-400 dark:text-gray-500 text-sm">Loading note...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-red-50 dark:bg-red-900/20">
        <span className="text-red-400 text-sm">Error: {error}</span>
      </div>
    );
  }

  if (!content || content.trim().length === 0) {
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
  var _s = useState(null), content = _s[0], setContent = _s[1];
  var _l = useState(true), loading = _l[0], setLoading = _l[1];

  useEffect(function() {
    fetch(url)
      .then(function(r) { return r.text(); })
      .then(function(text) { setContent(text); setLoading(false); })
      .catch(function() { setLoading(false); });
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
  var icons = {
    image: 'IMG',
    video: 'VID',
    document: 'DOC',
    markdown: 'MD',
    writing: 'TXT',
    other: 'FILE'
  };
  var colors = {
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
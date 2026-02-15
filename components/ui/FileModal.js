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

export default function FileModal({ archive, onClose }) {
  if (!archive) return null;

  var fileUrl = '/api/file/' + archive.file_path;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80" onClick={onClose}>
      <div className="relative max-w-5xl w-full max-h-[90vh] mx-4" onClick={function(e) { e.stopPropagation(); }}>
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white text-sm hover:text-gray-300 z-10"
        >
          Close (Esc)
        </button>

        <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-2xl">
          <div className="max-h-[70vh] overflow-auto">
            <FullPreview
              fileUrl={fileUrl}
              mimeType={archive.mime_type}
              fileType={archive.file_type}
              title={archive.title}
            />
          </div>
          <div className="p-4 border-t border-gray-100 dark:border-gray-700">
            <h2 className="font-semibold text-lg text-gray-900 dark:text-white">{archive.title}</h2>
            {archive.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{archive.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400 dark:text-gray-500">
              <span>{archive.file_type}</span>
              <span>{formatSize(archive.file_size)}</span>
              <span>{new Date(archive.created_at).toLocaleDateString()}</span>
              <span className={archive.visibility === 'public' ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}>
                {archive.visibility === 'public' ? 'Public' : 'Private'}
              </span>
              <a href={fileUrl} download={archive.file_name || archive.title} className="text-violet-600 dark:text-violet-400 hover:underline ml-auto">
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
      <div className="flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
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

  if (mimeType && (mimeType.startsWith('text/markdown') || mimeType === 'text/x-markdown')) {
    return <FullMarkdown url={fileUrl} />;
  }

  if (mimeType && mimeType.startsWith('text/plain')) {
    return <FullText url={fileUrl} />;
  }

  if (mimeType === 'application/pdf') {
    return (
      <iframe src={fileUrl} className="w-full" style={{ height: '60vh', border: 'none' }} title={title} />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 bg-gray-50 dark:bg-gray-900">
      <span className="text-4xl font-mono text-gray-300 dark:text-gray-600 mb-4">{fileType || 'FILE'}</span>
      <a href={fileUrl} download className="text-violet-600 dark:text-violet-400 hover:underline text-sm">Download file</a>
    </div>
  );
}

function FullMarkdown({ url }) {
  var _s = useState(null), content = _s[0], setContent = _s[1];
  var _l = useState(true), loading = _l[0], setLoading = _l[1];

  useEffect(function() {
    setLoading(true);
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
        console.error('MD modal error:', err);
        setLoading(false);
      });
  }, [url]);

  if (loading) return <div className="p-8 text-center text-gray-400 dark:text-gray-500">Loading note...</div>;

  return (
    <div className="p-8 bg-amber-50 dark:bg-amber-900/20 min-h-[300px]">
      <div className="prose prose-amber dark:prose-invert max-w-none
        prose-headings:text-amber-900 dark:prose-headings:text-amber-200
        prose-p:text-gray-700 dark:prose-p:text-gray-300
        prose-a:text-violet-600 dark:prose-a:text-violet-400
        prose-strong:text-amber-800 dark:prose-strong:text-amber-300
        prose-code:bg-amber-100 dark:prose-code:bg-amber-900/40 prose-code:px-1 prose-code:rounded
        prose-pre:bg-gray-800 dark:prose-pre:bg-gray-950 prose-pre:text-gray-100 prose-pre:p-4 prose-pre:rounded-lg
        prose-blockquote:border-amber-300 dark:prose-blockquote:border-amber-700 prose-blockquote:text-gray-600 dark:prose-blockquote:text-gray-400
        prose-hr:border-amber-200 dark:prose-hr:border-amber-800
        prose-img:rounded-lg">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {content || '(empty note)'}
        </ReactMarkdown>
      </div>
    </div>
  );
}

function FullText({ url }) {
  var _s = useState(null), content = _s[0], setContent = _s[1];
  var _l = useState(true), loading = _l[0], setLoading = _l[1];

  useEffect(function() {
    fetch(url)
      .then(function(r) { return r.text(); })
      .then(function(text) { setContent(text); setLoading(false); })
      .catch(function() { setLoading(false); });
  }, [url]);

  if (loading) return <div className="p-8 text-center text-gray-400 dark:text-gray-500">Loading...</div>;

  return (
    <pre className="p-8 text-sm text-gray-700 dark:text-gray-300 font-mono whitespace-pre-wrap bg-white dark:bg-gray-800 min-h-[200px]">
      {content || '(empty file)'}
    </pre>
  );
}

function formatSize(bytes) {
  if (bytes === 0) return '0 B';
  var k = 1024;
  var sizes = ['B', 'KB', 'MB', 'GB'];
  var i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
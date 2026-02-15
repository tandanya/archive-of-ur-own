'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import FilePreview from '@/components/ui/FilePreview';
import FileModal from '@/components/ui/FileModal';

export default function PortfolioPage() {
  const params = useParams();
  const [profile, setProfile] = useState(null);
  const [items, setItems] = useState([]);
  const [folders, setFolders] = useState([]);
  const [rootCount, setRootCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [currentFolderName, setCurrentFolderName] = useState('');

  useEffect(() => {
    fetch('/api/portfolio?username=' + params.username)
      .then(function(r) { if (!r.ok) throw new Error('Not found'); return r.json(); })
      .then(function(data) {
        setProfile(data.profile);
        setItems(data.items);
        setFolders(data.folders || []);
        setRootCount(data.rootCount || 0);
        setLoading(false);
      })
      .catch(function() { setError('Portfolio not found'); setLoading(false); });
  }, [params.username]);

  useEffect(function() {
    var handleEsc = function(e) { if (e.key === 'Escape') setSelectedItem(null); };
    window.addEventListener('keydown', handleEsc);
    return function() { window.removeEventListener('keydown', handleEsc); };
  }, []);

  var filteredItems;
  if (currentFolder === null) {
    filteredItems = items;
  } else if (currentFolder === 'root') {
    filteredItems = items.filter(function(i) { return !i.folder_id; });
  } else {
    filteredItems = items.filter(function(i) { return i.folder_id === currentFolder; });
  }

  var formatSize = function(bytes) {
    if (bytes === 0) return '0 B';
    var k = 1024; var sizes = ['B', 'KB', 'MB', 'GB'];
    var i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900"><p className="text-gray-400 dark:text-gray-500">Loading...</p></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900"><p className="text-gray-500 dark:text-gray-400">{error}</p></div>;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <header className="max-w-5xl mx-auto px-6 py-16 text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{profile.displayName}</h1>
        {profile.bio && <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto">{profile.bio}</p>}
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-4">{items.length} public items</p>
      </header>

      <div className="max-w-6xl mx-auto px-6 mb-8">
        {currentFolder !== null && (
          <button
            onClick={function() { setCurrentFolder(null); setCurrentFolderName(''); }}
            className="text-sm text-violet-600 dark:text-violet-400 hover:underline mb-4 inline-flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Back to all
          </button>
        )}

        {currentFolder !== null && (
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            {currentFolder === 'root' ? 'Uncategorized' : currentFolderName}
          </h2>
        )}

        {currentFolder === null && folders.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-8">
            {rootCount > 0 && (
              <button
                onClick={function() { setCurrentFolder('root'); setCurrentFolderName('Uncategorized'); }}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-left hover:border-violet-300 dark:hover:border-violet-600 hover:shadow-sm transition-all group"
              >
                <div className="flex items-center gap-2 mb-1">
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" /></svg>
                </div>
                <div className="text-sm font-medium truncate text-gray-700 dark:text-gray-300 group-hover:text-violet-700 dark:group-hover:text-violet-400">Uncategorized</div>
                <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">{rootCount} items</div>
              </button>
            )}
            {folders.map(function(f) {
              var count = items.filter(function(i) { return i.folder_id === f.id; }).length;
              return (
                <button
                  key={f.id}
                  onClick={function() { setCurrentFolder(f.id); setCurrentFolderName(f.name); }}
                  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-left hover:border-violet-300 dark:hover:border-violet-600 hover:shadow-sm transition-all group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <svg className="w-5 h-5 text-violet-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" /></svg>
                  </div>
                  <div className="text-sm font-medium truncate text-gray-700 dark:text-gray-300 group-hover:text-violet-700 dark:group-hover:text-violet-400">{f.name}</div>
                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">{count} items</div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <main className="max-w-6xl mx-auto px-6 pb-20">
        {filteredItems.length === 0 ? (
          <p className="text-center text-gray-400 dark:text-gray-500 py-20">
            {currentFolder !== null ? 'No public items in this folder.' : 'Nothing shared yet.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map(function(item) {
              return (
                <div key={item.id} onClick={function() { setSelectedItem(item); }} className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-xl overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="h-48 overflow-hidden">
                    <FilePreview filePath={item.file_path} mimeType={item.mime_type} fileType={item.file_type} title={item.title} />
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-gray-900 dark:text-white truncate">{item.title}</h3>
                    {item.folder_name && (
                      <span className="inline-block mt-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-2 py-0.5 rounded-full">{item.folder_name}</span>
                    )}
                    {item.description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{item.description}</p>}
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-gray-400 dark:text-gray-500">{formatSize(item.file_size)}</span>
                      <span className="text-xs text-gray-400 dark:text-gray-500">{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="text-center py-8 text-sm text-gray-400 dark:text-gray-500">
        Powered by Archive of Ur Own
      </footer>

      {selectedItem && (
        <FileModal archive={selectedItem} onClose={function() { setSelectedItem(null); }} />
      )}
    </div>
  );
}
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [activeFolder, setActiveFolder] = useState(null);

  useEffect(() => {
    fetch('/api/portfolio?username=' + params.username)
      .then(r => { if (!r.ok) throw new Error('Not found'); return r.json(); })
      .then(data => {
        setProfile(data.profile);
        setItems(data.items);
        setFolders(data.folders || []);
        setLoading(false);
      })
      .catch(() => { setError('Portfolio not found'); setLoading(false); });
  }, [params.username]);

  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape') setSelectedItem(null); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const filteredItems = activeFolder
    ? items.filter(i => i.folder_name === activeFolder)
    : items;

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024; const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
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

      {folders.length > 0 && (
        <div className="max-w-6xl mx-auto px-6 mb-8">
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() => setActiveFolder(null)}
              className={'px-4 py-2 rounded-full text-sm font-medium transition-colors ' +
                (!activeFolder ? 'bg-violet-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700')}
            >
              All
            </button>
            {folders.map(f => (
              <button
                key={f.id}
                onClick={() => setActiveFolder(f.name)}
                className={'px-4 py-2 rounded-full text-sm font-medium transition-colors ' +
                  (activeFolder === f.name ? 'bg-violet-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700')}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-6 pb-20">
        {filteredItems.length === 0 ? (
          <p className="text-center text-gray-400 dark:text-gray-500 py-20">
            {activeFolder ? 'No public items in this collection.' : 'Nothing shared yet.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map(item => (
              <div key={item.id} onClick={() => setSelectedItem(item)} className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-xl overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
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
            ))}
          </div>
        )}
      </main>

      <footer className="text-center py-8 text-sm text-gray-400 dark:text-gray-500">
        Powered by Archive of Ur Own
      </footer>

      {selectedItem && (
        <FileModal archive={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
}
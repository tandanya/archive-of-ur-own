'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import FilePreview from '@/components/ui/FilePreview';
import FileModal from '@/components/ui/FileModal';

export default function VaultPage() {
  const [folders, setFolders] = useState([]);
  const [archives, setArchives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [search, setSearch] = useState('');
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [selectedArchive, setSelectedArchive] = useState(null);
  const fileInputRef = useRef(null);

  const fetchContents = useCallback(async () => {
    setLoading(true);
    try {
      const fParam = currentFolder || '';
      const [fRes, aRes] = await Promise.all([
        fetch('/api/folders?parentId=' + fParam),
        fetch('/api/archives?folderId=' + (currentFolder || 'root') + (search ? '&search=' + search : '')),
      ]);
      const fData = await fRes.json();
      const aData = await aRes.json();
      setFolders(fData.folders || []);
      setArchives(aData.archives || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [currentFolder, search]);

  useEffect(() => { fetchContents(); }, [fetchContents]);

  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape') setSelectedArchive(null); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const createFolder = async () => {
    if (!newFolderName.trim()) return;
    await fetch('/api/folders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newFolderName, parentId: currentFolder }),
    });
    setNewFolderName('');
    setShowNewFolder(false);
    fetchContents();
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const formData = new FormData();
    for (const file of files) { formData.append('files', file); }
    if (currentFolder) formData.append('folderId', currentFolder);
    formData.append('visibility', 'private');
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.uploaded) alert('Uploaded ' + data.total + ' files' + (data.failed > 0 ? ', ' + data.failed + ' failed' : ''));
      fetchContents();
    } catch { alert('Upload failed'); }
    e.target.value = '';
  };

  const toggleVisibility = async (e, archive) => {
    e.stopPropagation();
    const newVis = archive.visibility === 'private' ? 'public' : 'private';
    await fetch('/api/archives/' + archive.id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visibility: newVis }),
    });
    fetchContents();
  };

  const deleteArchive = async (e, archive) => {
    e.stopPropagation();
    if (!confirm('Delete "' + archive.title + '"?')) return;
    await fetch('/api/archives/' + archive.id, { method: 'DELETE' });
    setSelectedArchive(null);
    fetchContents();
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024; const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-2">
          {currentFolder && <button onClick={() => setCurrentFolder(null)} className="text-sm text-violet-600 hover:underline">Back to root</button>}
          <h1 className="text-xl font-bold">{currentFolder ? 'Folder' : 'All Archives'}</h1>
        </div>
        <div className="flex items-center gap-2">
          <input type="text" placeholder="Search..." className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" value={search} onChange={e => setSearch(e.target.value)} />
          <button onClick={() => setShowNewFolder(true)} className="bg-white border border-gray-300 px-3 py-2 rounded-lg text-sm hover:bg-gray-50">New Folder</button>
          <button onClick={() => fileInputRef.current?.click()} className="bg-violet-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-violet-700">Upload</button>
          <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleUpload} />
        </div>
      </div>

      {showNewFolder && (
        <div className="flex items-center gap-2 mb-4 bg-white p-3 rounded-lg border border-gray-200">
          <input type="text" placeholder="Folder name" className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" value={newFolderName} onChange={e => setNewFolderName(e.target.value)} onKeyDown={e => e.key === 'Enter' && createFolder()} autoFocus />
          <button onClick={createFolder} className="bg-violet-600 text-white px-4 py-2 rounded-lg text-sm">Create</button>
          <button onClick={() => setShowNewFolder(false)} className="text-gray-400 hover:text-gray-600 px-2">X</button>
        </div>
      )}

      {loading ? <div className="text-center py-20 text-gray-400">Loading...</div> : (
        <>
          {folders.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
              {folders.map(f => (
                <button key={f.id} onClick={() => setCurrentFolder(f.id)} className="bg-white border border-gray-200 rounded-xl p-4 text-left hover:border-violet-300 hover:shadow-sm transition-all">
                  <div className="text-2xl mb-2">[DIR]</div>
                  <div className="text-sm font-medium truncate">{f.name}</div>
                </button>
              ))}
            </div>
          )}

          {archives.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {archives.map(a => (
                <div key={a.id} onClick={() => setSelectedArchive(a)} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                  <div className="h-48 overflow-hidden">
                    <FilePreview
                      filePath={a.file_path}
                      mimeType={a.mime_type}
                      fileType={a.file_type}
                      title={a.title}
                      size="card"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="font-medium text-sm truncate">{a.title}</h3>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-400">{formatSize(a.file_size)}</span>
                      <div className="flex items-center gap-1">
                        <button onClick={(e) => toggleVisibility(e, a)} className={'text-xs px-2 py-1 rounded-full ' + (a.visibility === 'public' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500')}>
                          {a.visibility === 'public' ? 'Public' : 'Private'}
                        </button>
                        <button onClick={(e) => deleteArchive(e, a)} className="text-xs text-red-400 hover:text-red-600 px-1">Del</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : folders.length === 0 ? (
            <div className="text-center py-20">
              <h2 className="text-xl font-semibold text-gray-700 mb-2">Your archive is empty</h2>
              <p className="text-gray-400 mb-6">Upload your first file to get started</p>
              <button onClick={() => fileInputRef.current?.click()} className="bg-violet-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-violet-700">Upload Files</button>
            </div>
          ) : null}
        </>
      )}

      {selectedArchive && (
        <FileModal archive={selectedArchive} onClose={() => setSelectedArchive(null)} />
      )}
    </div>
  );
}
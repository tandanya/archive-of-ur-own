'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import FilePreview from '@/components/ui/FilePreview';
import FileModal from '@/components/ui/FileModal';

export default function VaultPage() {
  const [folders, setFolders] = useState([]);
  const [allFolders, setAllFolders] = useState([]);
  const [archives, setArchives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [currentFolderName, setCurrentFolderName] = useState('');
  const [search, setSearch] = useState('');
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [selectedArchive, setSelectedArchive] = useState(null);
  const [movingArchive, setMovingArchive] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const fetchContents = useCallback(async () => {
    setLoading(true);
    try {
      const fParam = currentFolder || '';
      const [fRes, aRes, allFRes] = await Promise.all([
        fetch('/api/folders?parentId=' + fParam),
        fetch('/api/archives?folderId=' + (currentFolder || 'root') + (search ? '&search=' + search : '')),
        fetch('/api/folders'),
      ]);
      const fData = await fRes.json();
      const aData = await aRes.json();
      const allFData = await allFRes.json();
      setFolders(fData.folders || []);
      setArchives(aData.archives || []);
      setAllFolders(allFData.folders || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [currentFolder, search]);

  useEffect(() => { fetchContents(); }, [fetchContents]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setSelectedArchive(null);
        setMovingArchive(null);
      }
    };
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

  const uploadFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const formData = new FormData();
    for (const file of fileList) { formData.append('files', file); }
    if (currentFolder) formData.append('folderId', currentFolder);
    formData.append('visibility', 'private');
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.total > 0) alert('Uploaded ' + data.total + ' files' + (data.failed > 0 ? ', ' + data.failed + ' failed' : ''));
      else if (data.failed > 0) alert(data.failed + ' files failed to upload');
      fetchContents();
    } catch { alert('Upload failed'); }
  };

  const handleFileInput = (e) => {
    uploadFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    uploadFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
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

  const moveToFolder = async (archiveId, folderId) => {
    await fetch('/api/archives/' + archiveId, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder_id: folderId }),
    });
    setMovingArchive(null);
    fetchContents();
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024; const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className="min-h-[60vh] relative"
    >
      {dragOver && (
        <div className="absolute inset-0 z-40 bg-violet-50 dark:bg-violet-900/30 bg-opacity-90 border-4 border-dashed border-violet-400 dark:border-violet-500 rounded-2xl flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <p className="text-2xl font-bold text-violet-600 dark:text-violet-300 mb-2">Drop files here</p>
            <p className="text-sm text-violet-400 dark:text-violet-500">Files will be uploaded to {currentFolder ? 'this folder' : 'root'}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-2">
          {currentFolder && (
            <button onClick={() => { setCurrentFolder(null); setCurrentFolderName(''); }} className="text-sm text-violet-600 dark:text-violet-400 hover:underline">
              Back to root
            </button>
          )}
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">{currentFolder ? currentFolderName || 'Folder' : 'All Archives'}</h1>
        </div>
        <div className="flex items-center gap-2">
          <input type="text" placeholder="Search..." className="px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-gray-400 dark:placeholder-gray-500" value={search} onChange={e => setSearch(e.target.value)} />
          <button onClick={() => setShowNewFolder(true)} className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 px-3 py-2 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-600">New Folder</button>
          <button onClick={() => fileInputRef.current?.click()} className="bg-violet-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-violet-700">Upload</button>
          <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleFileInput} />
        </div>
      </div>

      {showNewFolder && (
        <div className="flex items-center gap-2 mb-4 bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
          <input type="text" placeholder="Folder name" className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-gray-400 dark:placeholder-gray-500" value={newFolderName} onChange={e => setNewFolderName(e.target.value)} onKeyDown={e => e.key === 'Enter' && createFolder()} autoFocus />
          <button onClick={createFolder} className="bg-violet-600 text-white px-4 py-2 rounded-lg text-sm">Create</button>
          <button onClick={() => setShowNewFolder(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 px-2">X</button>
        </div>
      )}

      {loading ? <div className="text-center py-20 text-gray-400 dark:text-gray-500">Loading...</div> : (
        <>
          {folders.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
              {folders.map(f => (
                <button key={f.id} onClick={() => { setCurrentFolder(f.id); setCurrentFolderName(f.name); }} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-left hover:border-violet-300 dark:hover:border-violet-600 hover:shadow-sm transition-all group">
                  <div className="flex items-center gap-2 mb-1">
                    <svg className="w-5 h-5 text-violet-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" /></svg>
                  </div>
                  <div className="text-sm font-medium truncate text-gray-700 dark:text-gray-300 group-hover:text-violet-700 dark:group-hover:text-violet-400">{f.name}</div>
                </button>
              ))}
            </div>
          )}

          {archives.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {archives.map(a => (
                <div key={a.id} onClick={() => setSelectedArchive(a)} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                  <div className="h-48 overflow-hidden">
                    <FilePreview filePath={a.file_path} mimeType={a.mime_type} fileType={a.file_type} title={a.title} />
                  </div>
                  <div className="p-3">
                    <h3 className="font-medium text-sm truncate text-gray-900 dark:text-white">{a.title}</h3>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-400 dark:text-gray-500">{formatSize(a.file_size)}</span>
                      <div className="flex items-center gap-1">
                        <button onClick={(e) => { e.stopPropagation(); setMovingArchive(a); }} className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600" title="Move to folder">
                          Move
                        </button>
                        <button onClick={(e) => toggleVisibility(e, a)} className={'text-xs px-2 py-1 rounded-full ' + (a.visibility === 'public' ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400')}>
                          {a.visibility === 'public' ? 'Public' : 'Private'}
                        </button>
                        <button onClick={(e) => deleteArchive(e, a)} className="text-xs text-red-400 hover:text-red-600 dark:text-red-500 dark:hover:text-red-400 px-1">Del</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : folders.length === 0 ? (
            <div className="text-center py-20">
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">Your archive is empty</h2>
              <p className="text-gray-400 dark:text-gray-500 mb-6">Drag files here or click Upload</p>
              <button onClick={() => fileInputRef.current?.click()} className="bg-violet-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-violet-700">Upload Files</button>
            </div>
          ) : null}
        </>
      )}

      {selectedArchive && (
        <FileModal archive={selectedArchive} onClose={() => setSelectedArchive(null)} />
      )}

      {movingArchive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={() => setMovingArchive(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold text-lg mb-1 text-gray-900 dark:text-white">Move &quot;{movingArchive.title}&quot;</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Select destination folder</p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              <button
                onClick={() => moveToFolder(movingArchive.id, '')}
                className={'w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ' + (!movingArchive.folder_id ? 'bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 font-medium' : 'text-gray-700 dark:text-gray-300')}
              >
                Root (no folder)
              </button>
              {allFolders.map(f => (
                <button
                  key={f.id}
                  onClick={() => moveToFolder(movingArchive.id, f.id)}
                  className={'w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 ' + (movingArchive.folder_id === f.id ? 'bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 font-medium' : 'text-gray-700 dark:text-gray-300')}
                >
                  <svg className="w-4 h-4 text-violet-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" /></svg>
                  {f.name}
                </button>
              ))}
            </div>
            <button onClick={() => setMovingArchive(null)} className="mt-4 w-full text-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
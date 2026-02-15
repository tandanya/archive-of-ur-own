'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function VaultLayout({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me').then(r => {
      if (r.status === 401) { router.replace('/login'); return null; }
      return r.json();
    }).then(data => {
      if (data && data.user) setUser(data.user);
      setLoading(false);
    }).catch(() => router.replace('/login'));
  }, [router]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><p className="text-gray-400">Loading vault...</p></div>;
  if (!user) return null;

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">Vault</span>
          <span className="font-bold text-lg">Archive</span>
        </div>
        <div className="flex items-center gap-4">
          <a href={'/p/' + user.username} target="_blank" className="text-sm text-violet-600 hover:underline">View Portfolio</a>
          <span className="text-sm text-gray-500">{user.display_name}</span>
          <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-700">Logout</button>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
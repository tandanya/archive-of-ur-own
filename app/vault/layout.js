'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function VaultLayout({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
    fetch('/api/auth/me').then(r => {
      if (r.status === 401) { router.replace('/login'); return null; }
      return r.json();
    }).then(data => {
      if (data && data.user) setUser(data.user);
      setLoading(false);
    }).catch(() => router.replace('/login'));
  }, [router]);

  const toggleTheme = () => {
    const newDark = !dark;
    setDark(newDark);
    if (newDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900"><p className="text-gray-400 dark:text-gray-500">Loading vault...</p></div>;
  if (!user) return null;

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-bold text-lg text-gray-900 dark:text-white">Vault</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="text-sm px-2 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600">
            {dark ? 'Light' : 'Dark'}
          </button>
          <a href={'/p/' + user.username} target="_blank" className="text-sm text-violet-600 dark:text-violet-400 hover:underline">Portfolio</a>
          <span className="text-sm text-gray-500 dark:text-gray-400">{user.display_name}</span>
          <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300">Logout</button>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
import './globals.css';

export const metadata = {
  title: 'Archive of Ur Own',
  description: 'Your self-hosted personal archive',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100 antialiased transition-colors">
        <ThemeScript />
        {children}
      </body>
    </html>
  );
}

function ThemeScript() {
  return (
    <script dangerouslySetInnerHTML={{ __html: `
      (function() {
        var theme = localStorage.getItem('theme');
        if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
          document.documentElement.classList.add('dark');
        }
      })();
    `}} />
  );
}
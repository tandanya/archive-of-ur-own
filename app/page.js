import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
      <div className="max-w-lg w-full text-center">
        <div className="text-6xl mb-6">&#x1F3DB;&#xFE0F;</div>
        <h1 className="text-4xl font-bold text-gray-900 mb-3">Archive of Ur Own</h1>
        <p className="text-lg text-gray-600 mb-8 leading-relaxed">
          Your self-hosted personal archive.<br />
          Your data. Your server. Your rules.
        </p>
        <Link href="/login" className="inline-block bg-violet-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-violet-700 transition-colors">
          Enter Vault
        </Link>
        <p className="text-sm text-gray-400 mt-8">Open source - Self-hosted - No third parties</p>
      </div>
    </div>
  );
}
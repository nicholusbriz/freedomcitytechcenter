import Link from 'next/link';
import Image from 'next/image';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-8 flex justify-center">
          <Image
            src="/selfless.png"
            alt="Freedom City Tech Center"
            width={120}
            height={120}
            className="rounded-2xl"
            style={{ width: 'auto', height: 'auto' }}
          />
        </div>
        
        <h1 className="text-6xl font-bold text-slate-900 mb-4">404</h1>
        
        <h2 className="text-2xl font-semibold text-slate-800 mb-4">
          Page Not Found
        </h2>
        
        <p className="text-lg text-slate-600 mb-8 leading-relaxed">
          Sorry, we couldn't find the page you're looking for. The page might have been moved, deleted, or never existed.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 font-medium text-white shadow-sm transition-all duration-200 hover:bg-blue-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Go to Homepage
          </Link>
          
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-xl border-2 border-slate-300 px-6 py-3 font-medium text-slate-700 transition-all duration-200 hover:bg-slate-50 hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2"
          >
            Go to Dashboard
          </Link>
        </div>
        
        <div className="mt-12 pt-8 border-t border-slate-200">
          <p className="text-sm text-slate-500">
            If you believe this is an error, please contact our support team.
          </p>
        </div>
      </div>
    </div>
  );
}

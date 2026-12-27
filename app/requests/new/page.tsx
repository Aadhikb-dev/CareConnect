'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NewRequestRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/requests/create');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-sm text-slate-500">Redirecting to request creator...</p>
    </div>
  );
}
'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';

// Splash shown once per browser session; repeat page loads skip it.
export default function Loader() {
  const [skip, setSkip] = useState(false);
  useEffect(() => {
    try {
      if (sessionStorage.getItem('ss_splash')) setSkip(true);
      else sessionStorage.setItem('ss_splash', '1');
    } catch { /* storage blocked: just show it */ }
  }, []);
  if (skip) return null;
  return (
    <div className="loader" aria-hidden="true">
      <div className="loader-inner">
        <Image src="/images/logo-white.webp" alt="" width={640} height={366} style={{ height: 96, width: 'auto' }} />
        <div className="bar"><i /></div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';

export function useAccess() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const token = document.cookie
          .split('; ')
          .find(row => row.startsWith('access_token='))
          ?.split('=')[1];

        if (token) {
          const res = await fetch(`/api/verify-token?token=${token}`);
          const data = await res.json();
          setIsUnlocked(data.valid);
        } else {
          setIsUnlocked(false);
        }
      } catch {
        setIsUnlocked(false);
      } finally {
        setLoading(false);
      }
    };

    checkAccess();
  }, []);

  return { isUnlocked, loading };
}
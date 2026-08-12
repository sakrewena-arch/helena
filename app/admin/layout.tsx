'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/admin/Sidebar';
import { Loader2, Menu } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session && pathname !== '/admin/login') {
        router.push('/admin/login');
      } else if (session) {
        setAuthenticated(true);
      }
      setLoading(false);
    };
    checkAuth();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event: string) => {
      if (event === 'SIGNED_OUT') { router.push('/admin/login'); setAuthenticated(false); }
      else if (event === 'SIGNED_IN') { setAuthenticated(true); }
    });
    return () => subscription.unsubscribe();
  }, [pathname, router]);

  // Listen for close-sidebar custom event
  useEffect(() => {
    const handler = () => setMobileMenuOpen(false);
    window.addEventListener('close-sidebar', handler);
    return () => window.removeEventListener('close-sidebar', handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileMenuOpen(false); }, [pathname]);

  if (pathname === '/admin/login') return <>{children}</>;
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-deep-black"><Loader2 className="w-8 h-8 text-gold animate-spin" /></div>;
  if (!authenticated) return null;

  return (
    <div className="min-h-screen bg-deep-black">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 glass-dark flex items-center justify-between px-4 h-14">
        <span className="font-serif font-bold text-gradient text-sm">Helena Admin</span>
        <button onClick={() => setMobileMenuOpen(true)} className="text-white p-2">
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/70" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Sidebar - fixed on mobile, sticky on desktop */}
      <div className={`${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed top-0 left-0 h-full z-50 transition-transform duration-300 ease-in-out`}>
        <Sidebar />
      </div>

      {/* Content */}
      <div className="lg:ml-64 p-4 md:p-8 pt-20 lg:pt-8 min-h-screen overflow-x-auto">
        {children}
      </div>
    </div>
  );
}
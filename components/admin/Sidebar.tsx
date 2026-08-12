'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Image,
  Link2,
  Tags,
  LogOut,
  Heart,
  FileText,
  X,
  MessageCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/requests', label: 'Demandes', icon: FileText },
  { href: '/admin/gallery', label: 'Galerie', icon: Image },
  { href: '/admin/chat', label: 'Chat', icon: MessageCircle },
  { href: '/admin/partners', label: 'Partenaires', icon: Link2 },
  { href: '/admin/categories', label: 'Catégories', icon: Tags },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/admin/login');
  };

  const closeSidebar = () => {
    const event = new CustomEvent('close-sidebar');
    window.dispatchEvent(event);
  };

  return (
    <aside className="h-full w-64 glass-dark border-r border-white/5 flex flex-col overflow-y-auto">
      {/* Logo + Close */}
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <Link href="/admin/dashboard" className="flex items-center gap-2" onClick={closeSidebar}>
          <Heart className="w-5 h-5 text-gold" />
          <span className="font-serif font-bold text-gradient text-lg">Helena Admin</span>
        </Link>
        <button onClick={closeSidebar} className="lg:hidden text-gray-400 hover:text-white p-1">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeSidebar}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all',
                isActive
                  ? 'bg-gold/10 text-gold border border-gold/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/5 transition-all w-full"
        >
          <LogOut className="w-4 h-4" />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}
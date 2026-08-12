'use client';

import Link from 'next/link';
import { Heart, Instagram, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative border-t border-white/5 pt-16 pb-8">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gold/[0.02] to-transparent pointer-events-none" />
      
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Heart className="w-5 h-5 text-rose-main" />
              <span className="text-lg font-serif font-bold text-gradient">
                Helena Mimi
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed max-w-md">
              All my content is 100% free. Support my work by creating
              an account with my partners using promo code H3L3NA.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-rose-main font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {[
                { href: '/gallery', label: 'Gallery' },
                { href: '/chat', label: 'Chat' },
                { href: '/about', label: 'About' },
                { href: '/faq', label: 'FAQ' },
                { href: '/contact', label: 'Contact' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-rose-main text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-rose-main font-semibold mb-4">Information</h3>
            <ul className="space-y-2">
              {[
                { href: '/privacy', label: 'Privacy Policy' },
                { href: '/terms', label: 'Terms of Use' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-rose-main text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-xs">
            &copy; {new Date().getFullYear()} Helena Mimi. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-500">
              Promo code: <span className="text-rose-main font-bold">H3L3NA</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
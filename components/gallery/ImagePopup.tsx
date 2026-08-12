'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface ImagePopupProps {
  image: {
    id: string;
    title: string;
    description: string;
    category: string;
    date: string;
  };
  onClose: () => void;
  onRequestAccess: () => void;
}

export function ImagePopup({ image, onClose, onRequestAccess }: ImagePopupProps) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/90 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Popup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative max-w-lg w-full glass-dark rounded-3xl p-8 z-10"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Blurred image preview */}
          <div className="w-full h-48 rounded-2xl blur-3xl mb-6 bg-gradient-to-br from-rose-main/20 to-rose/20" />

          {/* Content */}
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-rose-main/10 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-rose-main" />
            </div>

            <h3 className="text-xl font-serif font-bold text-white mb-2">
              🔒 Locked content
            </h3>

            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              To access all of Helena Mimi's content for free,
              simply create an account with one of the partners using
              promo code <span className="text-rose-main font-bold">H3L3NA</span>.
            </p>

            <div className="flex flex-col gap-3">
              <Link
                href="https://1xbet.com"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-rose px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Create account on 1xBet
              </Link>
              <Link
                href="https://betwinner.com"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Create account on BetWinner
              </Link>
              <button
                onClick={onRequestAccess}
                className="text-rose-main text-sm hover:text-rose-main-light transition-colors pt-2"
              >
                I already have an account
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
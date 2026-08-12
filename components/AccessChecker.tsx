'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Sparkles } from 'lucide-react';

interface AccessCheckerProps {
  isUnlocked: boolean;
  onShowWelcome: () => void;
}

export function AccessChecker({ isUnlocked, onShowWelcome }: AccessCheckerProps) {
  return (
    <AnimatePresence>
      {!isUnlocked && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed bottom-6 right-6 z-30"
        >
          <button
            onClick={onShowWelcome}
            className="glass-gold rounded-full px-5 py-3 flex items-center gap-2 glow-rose hover:scale-105 transition-transform"
          >
            <Lock className="w-4 h-4 text-rose-main" />
            <span className="text-rose-main text-sm font-semibold">Unlock access</span>
            <Sparkles className="w-3 h-3 text-rose-main" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
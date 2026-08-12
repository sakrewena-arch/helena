'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, Search, Film, X, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { ImagePopup } from '@/components/gallery/ImagePopup';
import { ValidationPopup } from '@/components/forms/ValidationPopup';
import { useAccess } from '@/hooks/use-access';

export default function GalleryPage() {
  const { isUnlocked } = useAccess();
  const [media, setMedia] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState('Toutes');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewerItem, setViewerItem] = useState<any | null>(null);
  const [lockedItem, setLockedItem] = useState<any | null>(null);
  const [showValidation, setShowValidation] = useState(false);

  const types = ['All', 'Photos', 'Videos'];

  useEffect(() => {
    const loadMedia = async () => {
      try {
        const { data, error } = await supabase
          .from('gallery_images')
          .select('*')
          .eq('visible', true)
          .order('created_at', { ascending: false });
        if (error) throw error;
        const heights = ['h-96', 'h-72', 'h-80', 'h-96', 'h-72', 'h-80'];
        setMedia(
          (data || []).map((m: any) => ({
            ...m,
            media_type: m.media_type || 'image',
            h: heights[Math.floor(Math.random() * heights.length)],
          }))
        );
      } catch {
        setMedia([]);
      } finally {
        setLoading(false);
      }
    };
    loadMedia();
  }, []);

  const filtered = media.filter((m) => {
    const isVideo = m.media_type === 'video';
    const matchesType =
      activeType === 'Toutes' || (activeType === 'Vidéos' ? isVideo : !isVideo);
    const matchesSearch = (m.title || '')
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handleClick = (item: any) => {
    if (isUnlocked) setViewerItem(item);
    else setLockedItem(item);
  };

  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">
            Exclusive <span className="text-gradient">gallery</span>
          </h1>
          <p className="text-gray-400 max-w-xl mx-auto">
            Discover all my content. Unlock access for free.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="max-w-4xl mx-auto mb-8"
        >
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-rose-main/50 focus:outline-none transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {types.map((type) => (
              <button
                key={type}
                onClick={() => setActiveType(type)}
                className={`px-4 py-2 rounded-full text-sm transition-all ${
                  activeType === type
                    ? 'bg-gold text-deep-black font-semibold'
                    : 'glass text-gray-300 hover:text-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </motion.div>

{loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-rose animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400">No content found</p>
          </div>
        ) : (
          <div className="masonry-grid max-w-7xl mx-auto">
            {filtered.map((image, index) => (
              <motion.div
                key={image.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="masonry-item"
              >
                <div
                  className="group relative w-full overflow-hidden rounded-2xl rose-border rose-border-hover transition-all duration-500 cursor-pointer"
                  onClick={() => handleClick(image)}
                >
                  {isUnlocked && image.image_url ? (
                    image.media_type === 'video' ? (
                      <video
                        src={image.image_url}
                        controls
                        playsInline
                        preload="metadata"
                        className={`w-full ${image.h} object-cover rounded-2xl transition-all duration-500 group-hover:scale-105`}
                      />
                    ) : (
                      <img
                        src={image.image_url}
                        alt=""
                        className={`w-full ${image.h} object-cover rounded-2xl transition-all duration-500 group-hover:scale-105`}
                      />
                    )
                  ) : (
                    <div
                      className={`w-full ${image.h} bg-gradient-to-br from-charcoal via-charcoal-light to-charcoal rounded-2xl blur-2xl scale-110 transition-all duration-500 group-hover:scale-105`}
                    />
                  )}

                  {!isUnlocked && (
                    <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-all duration-500 flex flex-col items-center justify-center">
                      <Lock className="w-8 h-8 text-rose mb-2 group-hover:scale-110 transition-transform" />
                      <p className="text-white text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        Click to unlock
                      </p>
                    </div>
                  )}

                  {!isUnlocked && image.media_type === 'video' && (
                    <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-black/60 text-white text-[10px] font-semibold flex items-center gap-1">
                      <Film className="w-3 h-3" /> VIDEO
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Visionneuse (contenu débloqué) */}
      {viewerItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-sm" onClick={() => setViewerItem(null)} />
          <div className="relative max-w-5xl w-full z-10">
            <button
              onClick={() => setViewerItem(null)}
              className="absolute -top-12 right-0 z-20 text-white bg-black/60 rounded-full p-2 hover:bg-rose transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            {viewerItem.media_type === 'video' ? (
              <video
                src={viewerItem.image_url}
                controls
                autoPlay
                playsInline
                className="w-full max-h-[85vh] rounded-2xl"
              />
            ) : (
              <img
                src={viewerItem.image_url}
                alt=""
                className="w-full max-h-[85vh] object-contain rounded-2xl"
              />
            )}
          </div>
        </div>
      )}

      {/* Aperçu verrouillé */}
      {lockedItem && (
        <ImagePopup
          image={{
            id: lockedItem.id,
            title: lockedItem.title,
            description: '',
            category: lockedItem.media_type === 'video' ? 'Vidéo' : 'Photo',
            date: lockedItem.date,
          }}
          onClose={() => setLockedItem(null)}
          onRequestAccess={() => {
            setLockedItem(null);
            setShowValidation(true);
          }}
        />
      )}

      <ValidationPopup isOpen={showValidation} onClose={() => setShowValidation(false)} />
    </div>
  );
}

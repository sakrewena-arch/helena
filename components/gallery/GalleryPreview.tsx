'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Eye } from 'lucide-react';
import { ImagePopup } from './ImagePopup';

interface GalleryPreviewProps {
  onRequestAccess: () => void;
}

const placeholderImages = [
  { id: '1', title: 'Plage paradisiaque', description: 'Vacances d\'été', category: 'Voyage', date: '2024-06-15' },
  { id: '2', title: 'Soirée glamour', description: 'Tenue de soirée', category: 'Mode', date: '2024-07-20' },
  { id: '3', title: 'Séance photo', description: 'Shooting professionnel', category: 'Portrait', date: '2024-08-10' },
  { id: '4', title: 'Coucher de soleil', description: 'Moment magique', category: 'Voyage', date: '2024-09-05' },
  { id: '5', title: 'Look du jour', description: 'Style décontracté', category: 'Mode', date: '2024-10-12' },
  { id: '6', title: 'Fitness', description: 'Entraînement', category: 'Sport', date: '2024-11-01' },
  { id: '7', title: 'Dîner chic', description: 'Restaurant étoilé', category: 'Lifestyle', date: '2024-11-20' },
  { id: '8', title: 'Vue imprenable', description: 'Voyage à Dubaï', category: 'Voyage', date: '2024-12-15' },
];

export function GalleryPreview({ onRequestAccess }: GalleryPreviewProps) {
  const [selectedImage, setSelectedImage] = useState<typeof placeholderImages[0] | null>(null);

  return (
    <section className="relative py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
            Exclusive <span className="text-gradient">gallery</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Discover a preview of my content. Unlock full access
            for free.
          </p>
        </motion.div>

        <div className="masonry-grid max-w-7xl mx-auto">
          {placeholderImages.map((image, index) => (
            <motion.div
              key={image.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="masonry-item"
            >
              <button
                onClick={() => setSelectedImage(image)}
                className="group relative w-full overflow-hidden rounded-2xl rose-border rose-border-hover transition-all duration-500"
              >
                {/* Blurred placeholder */}
                <div
                  className="w-full h-64 md:h-80 bg-charcoal rounded-2xl blur-2xl scale-110 transition-all duration-500 group-hover:scale-105"
                  style={{
                    background: `linear-gradient(135deg, #1a1a1a, #2a2a2a, #1a1a1a)`,
                  }}
                />
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-all duration-500 flex flex-col items-center justify-center">
                  <Lock className="w-10 h-10 text-rose-main mb-3 group-hover:scale-110 transition-transform" />
                  <p className="text-white font-semibold text-lg">{image.title}</p>
                  <p className="text-gray-400 text-sm">{image.category}</p>
                </div>

                {/* Hover effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                  <div className="glass rounded-full px-4 py-2 flex items-center gap-2">
                    <Eye className="w-4 h-4 text-rose-main" />
                    <span className="text-white text-sm">Voir plus</span>
                  </div>
                </div>
              </button>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <button
            onClick={onRequestAccess}
            className="btn-rose px-8 py-3 rounded-xl font-semibold"
          >
            Unlock full access for free
          </button>
        </motion.div>
      </div>

      {/* Image Popup */}
      {selectedImage && (
        <ImagePopup
          image={selectedImage}
          onClose={() => setSelectedImage(null)}
          onRequestAccess={onRequestAccess}
        />
      )}
    </section>
  );
}
'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, Trash2, Eye, EyeOff, Loader2, Upload, X, Film, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export default function AdminGalleryPage() {
  const [media, setMedia] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { fetchMedia(); }, []);

  const fetchMedia = async () => {
    try {
      const { data, error } = await supabase
        .from('gallery_images')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setMedia(data || []);
    } catch (error) {
      console.error('Erreur chargement médias:', error);
      toast.error('Impossible de charger les médias. Vérifiez que la table gallery_images existe.');
    } finally {
      setLoading(false);
    }
  };

  const isVideo = (file: { type?: string; media_type?: string }) =>
    file.media_type === 'video' || (file.type ? file.type.startsWith('video/') : false);
  const isImage = (file: { type?: string; media_type?: string }) =>
    file.media_type === 'image' || (file.type ? file.type.startsWith('image/') : false);

  const addFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter(
      (f) => f.type.startsWith('image/') || f.type.startsWith('video/')
    );
    if (files.length === 0) {
      toast.error('Sélectionnez des images ou des vidéos');
      return;
    }
    setSelectedFiles((prev) => [...prev, ...files]);
    // Réinitialiser pour permettre de re-sélectionner le même fichier
    e.target.value = '';
  };

  const removeFile = (index: number) =>
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));

  const handlePublish = async () => {
    if (selectedFiles.length === 0) return;
    setUploading(true);
    let success = 0;
    let failed = 0;

    for (const file of selectedFiles) {
      try {
        const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
        const fileName = `gallery_${Date.now()}_${Math.random().toString(36).substring(2)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('gallery')
          .upload(fileName, file, { cacheControl: '3600', upsert: false });

        if (uploadError) {
          if (uploadError.message?.includes('Bucket not found')) {
            toast.error("Bucket 'gallery' inexistant. Créez-le dans Supabase > Storage > New bucket > 'gallery' (public)");
            failed++;
            continue;
          }
          failed++;
          continue;
        }

        const { data: { publicUrl } } = supabase.storage.from('gallery').getPublicUrl(fileName);

        const { error: insertError } = await supabase.from('gallery_images').insert({
          title: file.name,
          description: '',
          image_url: publicUrl,
          media_type: isVideo(file) ? 'video' : 'image',
          visible: true,
          date: new Date().toISOString().split('T')[0],
        });

        if (insertError) {
          failed++;
          continue;
        }
        success++;
      } catch {
        failed++;
      }
    }

    setUploading(false);
    setSelectedFiles([]);
    if (success > 0) toast.success(`${success} média(s) publié(s) avec succès`);
    if (failed > 0) toast.error(`${failed} média(s) ont échoué. Vérifiez les autorisations.`);
    fetchMedia();
  };

  const toggleVisibility = async (item: any) => {
    const next = !item.visible;
    const { error } = await supabase
      .from('gallery_images')
      .update({ visible: next })
      .eq('id', item.id);
    if (error) {
      toast.error("Erreur lors de la mise à jour");
      return;
    }
    setMedia((prev) => prev.map((m) => (m.id === item.id ? { ...m, visible: next } : m)));
    toast.success(next ? "Média visible" : "Média masqué");
  };

  const deleteMedia = async (item: any) => {
    if (!confirm('Supprimer ce média définitivement ?')) return;
    const { error } = await supabase.from('gallery_images').delete().eq('id', item.id);
    if (error) {
      toast.error('Erreur lors de la suppression');
      return;
    }
    // Suppression best-effort du fichier dans le bucket
    try {
      const url = item.image_url;
      const fileName = url.substring(url.lastIndexOf('/') + 1);
      if (fileName) await supabase.storage.from('gallery').remove([fileName]);
    } catch {}
    setMedia((prev) => prev.filter((m) => m.id !== item.id));
    toast.success('Média supprimé');
  };
  return (
    <div>
      {/* Zone de téléversement */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6 mb-8"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          onChange={addFiles}
          className="hidden"
        />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <h1 className="text-3xl font-serif font-bold text-white mb-1">Gestion de la galerie</h1>
            <p className="text-gray-400">
              Publiez des images et des vidéos. Sélectionnez plusieurs fichiers à la fois.
            </p>
          </div>
          {selectedFiles.length === 0 && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn-gold px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
            >
              <ImagePlus className="w-4 h-4" /> Sélectionner des médias
            </button>
          )}
        </div>

        {selectedFiles.length === 0 ? (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-white/15 rounded-2xl py-14 flex flex-col items-center justify-center gap-3 text-gray-400 hover:border-rose-main/40 hover:text-white transition-all"
          >
            <ImagePlus className="w-12 h-12" />
            <span className="font-semibold">Cliquez pour sélectionner images + vidéos</span>
            <span className="text-sm text-gray-500">Vous pouvez en choisir plusieurs à la fois</span>
          </button>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">
                {selectedFiles.length} fichier(s) sélectionné(s)
              </h3>
              <button
                onClick={() => setSelectedFiles([])}
                className="text-gray-400 hover:text-red-400 text-sm flex items-center gap-1"
              >
                <X className="w-4 h-4" /> Tout retirer
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
              {selectedFiles.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="relative rounded-xl overflow-hidden aspect-square bg-white/5 border border-white/10"
                >
                  {isVideo(file) ? (
                    <video src={URL.createObjectURL(file)} className="w-full h-full object-cover" muted playsInline />
                  ) : (
                    <img src={URL.createObjectURL(file)} alt={file.name} className="w-full h-full object-cover" />
                  )}
                  <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-black/60 text-white text-[10px] font-semibold">
                    {isVideo(file) ? <Film className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
                    {isVideo(file) ? 'VIDÉO' : 'IMAGE'}
                  </div>
                  <button
                    onClick={() => removeFile(index)}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-red-300 hover:bg-red-500 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn-outline px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
              >
                <ImagePlus className="w-4 h-4" /> Ajouter d'autres fichiers
              </button>
              <button
                onClick={handlePublish}
                disabled={uploading}
                className="btn-gold px-8 py-3 rounded-xl font-semibold flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Publication en cours...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" /> Publier {selectedFiles.length} média(s)
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Liste des médias publiés */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="text-xl font-semibold text-white mb-4">
          Médias publiés <span className="text-gray-500 text-sm">({media.length})</span>
        </h2>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-rose animate-spin" />
          </div>
        ) : media.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center">
            <ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Aucun média publié</p>
            <p className="text-gray-500 text-sm mt-2">
              Sélectionnez des images ou vidéos ci-dessus pour commencer
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map((item) => (
            <div
              key={item.id}
              className={`relative rounded-xl overflow-hidden aspect-square border border-white/10 group ${!item.visible ? 'opacity-50' : ''}`}
            >
              {isVideo(item) ? (
                <video
                  src={item.image_url}
                  className="w-full h-full object-cover"
                  controls
                  muted
                  playsInline
                />
              ) : (
                <img src={item.image_url} alt={item.title || ''} className="w-full h-full object-cover" />
              )}

              <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-black/60 text-white text-[10px] font-semibold">
                {isVideo(item) ? <Film className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
                {isVideo(item) ? 'VIDÉO' : 'IMAGE'}
              </div>

              <div className="absolute bottom-2 right-2 flex gap-2">
                <button
                  onClick={() => toggleVisibility(item)}
                  className="p-2 rounded-lg bg-black/60 text-white hover:bg-gold hover:text-black transition-colors"
                  title={item.visible ? 'Masquer' : 'Afficher'}
                >
                  {item.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => deleteMedia(item)}
                  className="p-2 rounded-lg bg-black/60 text-red-300 hover:bg-red-500 hover:text-white transition-colors"
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
        )}
      </motion.div>
    </div>
  );
}
'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, X, Check, Gift, Sparkles, Copy, ExternalLink, CheckCircle2, Upload, Loader2, Clock, ImagePlus, ImageIcon, LogIn, UserCheck, XCircle, Heart, Globe, Film } from 'lucide-react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { validationFormSchema, type ValidationFormValues } from '@/lib/validations';
import { supabase } from '@/lib/supabase';
import { AccessChecker } from '@/components/AccessChecker';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { toast } from 'sonner';
import { t, type Lang } from '@/lib/translations';

const countries = [
  'USA', 'États-Unis', 'France', 'Belgique', 'Suisse', 'Canada', 'Maroc', 'Algerie', 'Tunisie',
  'Senegal', "Cote d'Ivoire", 'Cameroun', 'RDC', 'Madagascar', 'Autre'
];

export default function HomePage() {
  const [lang, setLang] = useState<Lang>('en');
  const [showWelcome, setShowWelcome] = useState(false);
  const [showPartnerChoice, setShowPartnerChoice] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showAccessPopup, setShowAccessPopup] = useState(false);
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [showImagePopup, setShowImagePopup] = useState(false);
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [loginPlayerId, setLoginPlayerId] = useState('');
  const [loginStatus, setLoginStatus] = useState<'idle' | 'loading' | 'approved' | 'pending' | 'notfound'>('idle');
  const [confirmCopy, setConfirmCopy] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [galleryImages, setGalleryImages] = useState<any[]>([]);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [requestStatus, setRequestStatus] = useState<string | null>(null);
  const [initialCheckDone, setInitialCheckDone] = useState(false);
  const isUnlockedRef = useRef(false);

  useEffect(() => { isUnlockedRef.current = isUnlocked; }, [isUnlocked]);

  useEffect(() => {
    const loadImages = async () => {
      try {
        const { data } = await supabase.from('gallery_images').select('*').eq('visible', true).order('sort_order', { ascending: true });
        if (data) setGalleryImages(data.map((img: any) => ({ ...img, h: ['h-96', 'h-72', 'h-80', 'h-96', 'h-72', 'h-80'][Math.floor(Math.random() * 6)] })));
      } catch {}
    };
    loadImages();
  }, []);

  useEffect(() => {
    const checkAccess = async () => {
      if (isUnlockedRef.current) return;
      const token = document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1];
      if (token) {
        try {
          const res = await fetch(`/api/verify-token?token=${token}`);
          const data = await res.json();
          if (data.valid) {
            setIsUnlocked(true);
            setRequestStatus('approved');
            localStorage.removeItem('pending_request_id');
            setShowWelcome(false);
            setInitialCheckDone(true);
            return;
          }
        } catch {}
        // Token invalid - remove it
        document.cookie = 'access_token=; path=/; max-age=0';
      }

      // Check request status via API (lecture publique via clé service role)
      const playerId = localStorage.getItem('player_id');
      if (playerId) {
        try {
          const res = await fetch(`/api/check-request?playerId=${encodeURIComponent(playerId)}`);
          const { request: reqData } = await res.json();
          if (reqData) {
            setRequestStatus(reqData.status);
            if (reqData.status === 'approved' && reqData.access_token) {
              document.cookie = `access_token=${reqData.access_token}; path=/; max-age=${60*60*24*30}`;
              setIsUnlocked(true);
              setRequestStatus('approved');
              localStorage.removeItem('pending_request_id');
              setShowWelcome(false);
              setInitialCheckDone(true);
              return;
            }
          }
        } catch {}
      }
      if (!token && !playerId) setShowWelcome(true);
      setInitialCheckDone(true);
    };
    checkAccess();
    const interval = setInterval(() => { checkAccess(); }, 30000);
    return () => clearInterval(interval);
  }, []);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<ValidationFormValues>({ resolver: zodResolver(validationFormSchema) });

  const copyCode = (code: string, platform: string) => { navigator.clipboard.writeText(code); setConfirmCopy(platform); setTimeout(() => setConfirmCopy(null), 2000); };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files) setSelectedFiles(Array.from(e.target.files)); };
  const removeFile = (index: number) => setSelectedFiles(prev => prev.filter((_, i) => i !== index));

  const handleLogin = async () => {
    if (!loginPlayerId.trim() || loginPlayerId.length !== 4) return;
    setLoginStatus('loading');
    try {
      const res = await fetch(`/api/check-request?playerId=${encodeURIComponent(loginPlayerId.trim())}`);
      const { request: reqData } = await res.json();
      if (!reqData) { setLoginStatus('notfound'); return; }
      if (reqData.status === 'approved' && reqData.access_token) {
        document.cookie = `access_token=${reqData.access_token}; path=/; max-age=${60*60*24*30}`; setIsUnlocked(true); setRequestStatus('approved'); localStorage.setItem('player_id', loginPlayerId); localStorage.removeItem('pending_request_id'); setLoginStatus('approved'); setTimeout(() => { setShowLoginPopup(false); setLoginStatus('idle'); setLoginPlayerId(''); }, 2000);
      } else if (reqData.status === 'pending') { setLoginStatus('pending'); localStorage.setItem('player_id', loginPlayerId); setRequestStatus('pending'); }
      else setLoginStatus('notfound');
    } catch { setLoginStatus('notfound'); }
  };

  const handleImageClick = (image: any) => { if (isUnlocked) { setSelectedImage(image); setShowImagePopup(true); } else setShowAccessPopup(true); };

  const onSubmit = async (data: ValidationFormValues) => {
    try {
      setUploading(true);
      const uploadedUrls: string[] = [];
      for (const file of selectedFiles) {
        try {
          const fileExt = file.name.split('.').pop();
          const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
          const { error: uploadError } = await supabase.storage.from('proofs').upload(fileName, file);
          if (!uploadError) { const { data: { publicUrl } } = supabase.storage.from('proofs').getPublicUrl(fileName); uploadedUrls.push(publicUrl); }
        } catch (e) { console.warn('Upload failed:', e); }
      }
      const { error } = await supabase.from('validation_requests').insert({ first_name: data.first_name, last_name: data.last_name, country: data.country, platform: data.platform, player_id: data.player_id, registration_date: data.registration_date, screenshot_url: uploadedUrls.length > 0 ? uploadedUrls.join(',') : null, comment: data.comment || null, status: 'pending' });
      if (error) { toast.error("Error while sending"); return; }
      localStorage.setItem('pending_request_id', 'true'); localStorage.setItem('player_id', data.player_id); setShowForm(false); setShowSuccess(true); setRequestStatus('pending'); reset(); setSelectedFiles([]);
    } catch (error) { toast.error("Something went wrong"); console.error(error); } finally { setUploading(false); }
  };

  if (!initialCheckDone) return <div className="min-h-screen bg-deep-black flex items-center justify-center"><Loader2 className="w-8 h-8 text-rose animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-deep-black">
      <AccessChecker isUnlocked={isUnlocked} onShowWelcome={() => setShowWelcome(true)} />

      <header className="fixed top-0 left-0 right-0 z-40 glass-dark">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <span className="text-lg font-serif font-bold text-gradient"><Heart className="w-5 h-5 inline text-rose" /> Helena Mimi</span>
          <div className="flex items-center gap-2">
            {requestStatus === 'pending' && <span className="flex items-center gap-1 text-yellow-400 text-xs"><Clock className="w-3 h-3" /> {t('header.pending', lang)}</span>}
            {isUnlocked ? (
              <span className="flex items-center gap-1 text-green-400 text-sm"><CheckCircle2 className="w-4 h-4" /> {t('header.connected', lang)}</span>
            ) : (
              <>
                <button onClick={() => setShowLoginPopup(true)} className="btn-outline px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1"><LogIn className="w-3 h-3" /> {t('header.login', lang)}</button>
                <button onClick={() => setShowWelcome(true)} className="btn-rose px-3 py-1.5 rounded-lg text-xs font-semibold shadow-[inset_0_-2px_0_rgba(0,0,0,0.2)]">{t('header.register', lang)}</button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="pt-16 pb-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center gap-2 py-3 mb-6 text-xs text-gray-500">
            <span className="text-red-400 font-bold">18+</span>
            <span>{t('gallery.18', lang)}</span>
          </div>
          {galleryImages.length === 0 ? (
            <div className="text-center py-20"><ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" /><p className="text-gray-500 text-lg">{t('gallery.empty', lang)}</p><p className="text-gray-600 text-sm mt-2">{t('gallery.empty.sub', lang)}</p></div>
          ) : (
            <div className="masonry-grid">
              {galleryImages.map((image, index) => (
                <motion.div key={image.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }} className="masonry-item">
                  <div className="group relative overflow-hidden rounded-2xl rose-border rose-border-hover transition-all duration-500 cursor-pointer" onClick={() => handleImageClick(image)}>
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
                        <img src={image.image_url} alt={image.title} className={`w-full ${image.h} object-cover rounded-2xl transition-all duration-500 group-hover:scale-105`} />
                      )
                    ) : (
                      <div className={`w-full ${image.h} bg-gradient-to-br from-charcoal via-charcoal-light to-charcoal rounded-2xl blur-2xl scale-110 transition-all duration-500 group-hover:scale-105`} />
                    )}
                    {!isUnlocked && (
                      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-all duration-500 flex flex-col items-center justify-center">
                        <Lock className="w-8 h-8 text-rose mb-2 group-hover:scale-110 transition-transform" />
                        <p className="text-white text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">{t('gallery.click', lang)}</p>
                      </div>
                    )}
                    {!isUnlocked && image.media_type === 'video' && (
                      <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-black/60 text-white text-[10px] font-semibold flex items-center gap-1">
                        <Film className="w-3 h-3" /> VIDÉO
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
          {/* Chat communautaire */}
          <div className="mt-16">
            <ChatWidget isUnlocked={isUnlocked} onRequestAccess={() => setShowWelcome(true)} />
          </div>
        </div>
      </main>

      {/* Image Popup */}
      <AnimatePresence>
        {showImagePopup && selectedImage && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={() => setShowImagePopup(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative max-w-4xl w-full z-10">
              <button onClick={() => setShowImagePopup(false)} className="absolute top-4 right-4 z-20 text-white hover:text-rose transition-colors bg-black/50 rounded-full p-2"><X className="w-6 h-6" /></button>
              {selectedImage.image_url ? (
                selectedImage.media_type === 'video' ? (
                  <video src={selectedImage.image_url} controls autoPlay playsInline className="w-full max-h-[85vh] rounded-2xl" />
                ) : (
                  <img src={selectedImage.image_url} alt={selectedImage.title} className="w-full max-h-[85vh] object-contain rounded-2xl" />
                )
              ) : (
                <div className="w-full h-96 bg-charcoal rounded-2xl flex items-center justify-center"><ImageIcon className="w-16 h-16 text-gray-600" /></div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Welcome Popup */}
      <AnimatePresence>
        {showWelcome && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={() => setShowWelcome(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 30 }} className="relative max-w-lg w-full glass-dark rounded-3xl p-8 md:p-10 z-10 text-center border border-rose/20">
              <button onClick={() => setShowWelcome(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              <div className="w-16 h-16 rounded-full bg-rose/10 flex items-center justify-center mx-auto mb-4"><Sparkles className="w-8 h-8 text-rose" /></div>
              <div className="text-xs text-red-400 font-bold mb-3"><span>{t('welcome.18', lang)}</span> <span>{t('welcome.exclusive', lang)}</span></div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold mb-3">{t('welcome.title1', lang)}<span className="text-gradient">Helena Mimi</span></h2>
              <p className="text-xl font-bold text-gradient-rose mb-6">{t('welcome.title2', lang)}</p>
              <p className="text-gray-300 text-sm leading-relaxed mb-2">{t('welcome.text1', lang)}</p>
              <p className="text-gray-300 text-sm leading-relaxed mb-2">{t('welcome.text2', lang)}</p>
              <p className="text-gray-400 text-sm leading-relaxed mb-6">{t('welcome.text3', lang)}</p>
              <button onClick={() => { setShowWelcome(false); setShowPartnerChoice(true); }} className="btn-rose px-8 py-4 rounded-xl font-semibold w-full text-lg shadow-[inset_0_-4px_0_rgba(0,0,0,0.2)] hover:shadow-[inset_0_-6px_0_rgba(0,0,0,0.25)] active:shadow-[inset_0_2px_0_rgba(0,0,0,0.2)] transition-all">{t('welcome.btn', lang)}</button>
              <button onClick={() => { setShowWelcome(false); setShowLoginPopup(true); }} className="btn-outline px-8 py-3 rounded-xl font-semibold w-full mt-3 flex items-center justify-center gap-2"><LogIn className="w-4 h-4" /> {t('header.login', lang)}</button>
              <p className="text-gray-500 text-xs mt-4">{t('welcome.confirm', lang)}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Login Popup */}
      <AnimatePresence>
        {showLoginPopup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={() => { setShowLoginPopup(false); setLoginStatus('idle'); }} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative max-w-md w-full glass-dark rounded-3xl p-8 z-10 text-center border border-rose/20">
              <button onClick={() => { setShowLoginPopup(false); setLoginStatus('idle'); }} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              {loginStatus === 'approved' ? (
                <><div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4"><CheckCircle2 className="w-10 h-10 text-green-400" /></div><h3 className="text-xl font-bold text-white mb-2">{t('login.approved', lang)}</h3><p className="text-gray-400 text-sm">{t('login.approved.text', lang)}</p></>
              ) : loginStatus === 'pending' ? (
                <><div className="w-20 h-20 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-4"><Clock className="w-10 h-10 text-yellow-400" /></div><h3 className="text-xl font-bold text-white mb-2">{t('login.pending', lang)}</h3><p className="text-gray-400 text-sm">{t('login.pending.text', lang)}</p></>
              ) : loginStatus === 'notfound' ? (
                <><div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4"><XCircle className="w-10 h-10 text-red-400" /></div><h3 className="text-xl font-bold text-white mb-2">{t('login.notfound', lang)}</h3><p className="text-gray-400 text-sm mb-4">{t('login.notfound.text', lang)}</p><button onClick={() => { setShowLoginPopup(false); setShowPartnerChoice(true); setLoginStatus('idle'); }} className="btn-rose px-6 py-2.5 rounded-xl font-semibold w-full shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)]">{t('login.notfound.btn', lang)}</button></>
              ) : (
                <><div className="w-16 h-16 rounded-full bg-rose/10 flex items-center justify-center mx-auto mb-4"><UserCheck className="w-8 h-8 text-rose" /></div><h3 className="text-xl font-bold text-white mb-2">{t('login.title', lang)}</h3><p className="text-gray-400 text-sm mb-6">{t('login.subtitle', lang)}</p><div className="flex flex-col sm:flex-row gap-3 mb-4"><input type="text" value={loginPlayerId} onChange={(e) => setLoginPlayerId(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="1234" maxLength={4} className="w-full sm:flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-rose/50 focus:outline-none text-center text-2xl tracking-widest" /><button onClick={handleLogin} disabled={loginPlayerId.length !== 4 || loginStatus === 'loading'} className="btn-rose w-full sm:w-auto px-6 py-3 rounded-xl font-semibold disabled:opacity-50 shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)]">{loginStatus === 'loading' ? <Loader2 className="w-5 h-5 animate-spin" /> : t('login.ok', lang)}</button></div></>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Partner Choice Popup */}
      <AnimatePresence>
        {showPartnerChoice && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={() => setShowPartnerChoice(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative max-w-2xl w-full glass-dark rounded-3xl p-8 z-10 max-h-[90vh] overflow-y-auto border border-rose/20">
              <button onClick={() => setShowPartnerChoice(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              <h3 className="text-xl font-serif font-bold text-white text-center mb-6">{t('partner.title', lang)}</h3>
              <div className="space-y-3 mb-8">
                {[t('partner.step1', lang), t('partner.step2', lang), t('partner.step3', lang), t('partner.step4', lang), t('partner.step5', lang)].map((step, i) => (
                  <div key={i} className="flex items-start gap-3"><div className="w-7 h-7 rounded-full bg-rose/10 flex items-center justify-center flex-shrink-0 mt-0.5"><span className="text-rose text-xs font-bold">{i + 1}</span></div><p className="text-gray-300 text-sm">{step}</p></div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {[{ name: '1xBet', code: 'H3L3NA' }, { name: 'BetWinner', code: 'H3L3NA' }].map((partner) => (
                  <div key={partner.name} className="glass rounded-2xl p-5 text-center">
                    <h4 className="text-lg font-bold text-white mb-2">{partner.name}</h4>
                    <button onClick={() => copyCode(partner.code, partner.name)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose/10 text-rose text-sm mb-3 hover:bg-rose/20 transition-colors">
                      <span className="font-bold">{partner.code}</span>
                      {confirmCopy === partner.name ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <Link href="https://reffpa.com/L?" target="_blank" rel="noopener noreferrer" className="btn-rose px-4 py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 w-full shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)]">
                      <ExternalLink className="w-4 h-4" /> {t('partner.btn.register', lang)}
                    </Link>
                  </div>
                ))}
              </div>
              <div className="glass-rose rounded-2xl p-5 mb-6">
                <div className="flex items-center gap-2 justify-center mb-3"><Gift className="w-4 h-4 text-rose" /><span className="text-rose text-sm font-semibold">{t('partner.bonus.title', lang)}</span></div>
                <div className="grid grid-cols-2 gap-2">
                  {['Cashback 25%', "Bonus jusqu'a 200%", 'Freebets', 'Bonus de recharge', 'Promotions exclusives', 'Offres VIP', 'Recompenses hebdomadaires', "Et bien d'autres avantages"].map((bonus, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-gray-200"><Check className="w-3 h-3 text-rose flex-shrink-0" /> {bonus}</div>
                  ))}
                </div>
              </div>
              <button onClick={() => { setShowPartnerChoice(false); setShowForm(true); }} className="btn-rose px-6 py-3 rounded-xl font-semibold w-full mb-3 shadow-[inset_0_-4px_0_rgba(0,0,0,0.2)] hover:shadow-[inset_0_-6px_0_rgba(0,0,0,0.25)] active:shadow-[inset_0_2px_0_rgba(0,0,0,0.2)] transition-all">{t('partner.btn.submit', lang)}</button>
              <button onClick={() => { setShowPartnerChoice(false); setShowLoginPopup(true); }} className="btn-outline px-6 py-3 rounded-xl font-semibold w-full flex items-center justify-center gap-2"><LogIn className="w-4 h-4" /> {t('header.login', lang)}</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Validation Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={() => setShowForm(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative max-w-2xl w-full glass-dark rounded-3xl p-8 z-10 max-h-[90vh] overflow-y-auto">
              <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              <h3 className="text-xl font-serif font-bold text-white mb-6">{t('form.title', lang)}</h3>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-sm text-gray-300 mb-1">{t('form.firstname', lang)}</label><input {...register('first_name')} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-rose/50 focus:outline-none" placeholder={t('form.firstname', lang)} />{errors.first_name && <p className="text-red-400 text-xs mt-1">{errors.first_name.message}</p>}</div>
                  <div><label className="block text-sm text-gray-300 mb-1">{t('form.lastname', lang)}</label><input {...register('last_name')} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-rose/50 focus:outline-none" placeholder={t('form.lastname', lang)} />{errors.last_name && <p className="text-red-400 text-xs mt-1">{errors.last_name.message}</p>}</div>
                  <div><label className="block text-sm text-gray-300 mb-1">{t('form.country', lang)}</label><select {...register('country')} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:border-rose/50 focus:outline-none"><option value="" className="bg-deep-black">{t('form.select', lang)}</option>{countries.map((c) => <option key={c} value={c} className="bg-deep-black">{c}</option>)}</select>{errors.country && <p className="text-red-400 text-xs mt-1">{errors.country.message}</p>}</div>
                  <div><label className="block text-sm text-gray-300 mb-1">{t('form.platform', lang)}</label><select {...register('platform')} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:border-rose/50 focus:outline-none"><option value="" className="bg-deep-black">{t('form.select', lang)}</option><option value="1xbet" className="bg-deep-black">1xBet</option><option value="betwinner" className="bg-deep-black">BetWinner</option></select>{errors.platform && <p className="text-red-400 text-xs mt-1">{errors.platform.message}</p>}</div>
                  <div><label className="block text-sm text-gray-300 mb-1">{t('form.playerid', lang)}</label><input {...register('player_id')} maxLength={4} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-rose/50 focus:outline-none" placeholder="Ex: 1234" />{errors.player_id && <p className="text-red-400 text-xs mt-1">{errors.player_id.message}</p>}</div>
                  <div><label className="block text-sm text-gray-300 mb-1">{t('form.date', lang)}</label><input type="date" {...register('registration_date')} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:border-rose/50 focus:outline-none" />{errors.registration_date && <p className="text-red-400 text-xs mt-1">{errors.registration_date.message}</p>}</div>
                  <div className="md:col-span-2">
                    <label className="block text-sm text-gray-300 mb-1">{t('form.screenshot', lang)}</label>
                    <input type="file" accept="image/*" multiple onChange={handleFileChange} className="w-full text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-rose/20 file:text-rose hover:file:bg-rose/30" />
                    {selectedFiles.length > 0 && <div className="flex flex-wrap gap-2 mt-2">{selectedFiles.map((file, i) => <div key={i} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 text-xs text-gray-300"><ImagePlus className="w-3 h-3 text-rose" /><span className="truncate max-w-[100px]">{file.name}</span><button type="button" onClick={() => removeFile(i)} className="text-red-400"><X className="w-3 h-3" /></button></div>)}</div>}
                  </div>
                </div>
                <div><label className="block text-sm text-gray-300 mb-1">{t('form.comment', lang)}</label><textarea {...register('comment')} rows={3} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-rose/50 focus:outline-none resize-none" placeholder={t('form.comment', lang)} /></div>
                <button type="submit" disabled={isSubmitting || uploading} className="btn-rose px-8 py-3 rounded-xl font-semibold w-full flex items-center justify-center gap-2 disabled:opacity-50 shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)]">
                  {(isSubmitting || uploading) ? <><Loader2 className="w-4 h-4 animate-spin" /> {t('form.sending', lang)}</> : <><Upload className="w-4 h-4" /> {t('form.submit', lang)}</>}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Popup */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={() => setShowSuccess(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative max-w-lg w-full glass-dark rounded-3xl p-10 z-10 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }} className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6"><CheckCircle2 className="w-12 h-12 text-green-400" /></motion.div>
              <h3 className="text-3xl font-serif font-bold text-white mb-4">{t('success.thanks', lang)}</h3>
              <p className="text-gray-300 mb-2">{t('success.sent', lang)}</p>
              <p className="text-gray-400 text-sm leading-relaxed whitespace-pre-line">{t('success.text', lang)}</p>
              <button onClick={() => setShowSuccess(false)} className="btn-rose px-8 py-3 rounded-xl font-semibold mt-8 shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)]">{t('success.btn', lang)}</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Access Popup */}
      <AnimatePresence>
        {showAccessPopup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={() => setShowAccessPopup(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative max-w-lg w-full glass-dark rounded-3xl p-8 z-10 text-center">
              <button onClick={() => setShowAccessPopup(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              <div className="w-16 h-16 rounded-full bg-rose/10 flex items-center justify-center mx-auto mb-4"><Lock className="w-8 h-8 text-rose" /></div>
              <h3 className="text-xl font-serif font-bold text-white mb-2">{t('access.locked', lang)}</h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-6">{t('access.text', lang)} <span className="text-rose font-bold">H3L3NA</span>.</p>
              <div className="flex flex-col gap-3">
                <Link href="https://reffpa.com/L?" target="_blank" rel="noopener noreferrer" className="btn-rose px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)]"><ExternalLink className="w-4 h-4" /> {t('access.btn1', lang)}</Link>
                <Link href="https://reffpa.com/L?" target="_blank" rel="noopener noreferrer" className="btn-outline px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"><ExternalLink className="w-4 h-4" /> {t('access.btn2', lang)}</Link>
                <button onClick={() => { setShowAccessPopup(false); setShowForm(true); }} className="text-rose text-sm hover:text-rose-light pt-2">{t('access.already', lang)}</button>
                <button onClick={() => { setShowAccessPopup(false); setShowLoginPopup(true); }} className="text-gray-400 text-sm hover:text-white pt-1">{t('header.login', lang)}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
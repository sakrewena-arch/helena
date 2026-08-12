'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, CheckCircle, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { validationFormSchema, type ValidationFormValues } from '@/lib/validations';
import { supabase } from '@/lib/supabase';
import { SuccessPopup } from './SuccessPopup';

interface ValidationPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const countries = [
  'France', 'Belgique', 'Suisse', 'Canada', 'Maroc', 'Algérie', 'Tunisie',
  'Senegal', "Cote d'Ivoire", 'Cameroon', 'DRC', 'Madagascar', 'Other'
];

export function ValidationPopup({ isOpen, onClose }: ValidationPopupProps) {
  const [showForm, setShowForm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ValidationFormValues>({
    resolver: zodResolver(validationFormSchema),
  });

  const onSubmit = async (data: ValidationFormValues) => {
    try {
      setUploading(true);
      let screenshotUrl: string | null = null;

      if (screenshotFile) {
        const fileExt = screenshotFile.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('proofs')
          .upload(fileName, screenshotFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('proofs')
          .getPublicUrl(fileName);

        screenshotUrl = publicUrl;
      }

      const { error } = await supabase.from('validation_requests').insert({
        first_name: data.first_name,
        last_name: data.last_name,
        country: data.country,
        platform: data.platform,
        player_id: data.player_id,
        registration_date: data.registration_date,
        screenshot_url: screenshotUrl,
        comment: data.comment || null,
        status: 'pending',
      });

      if (error) throw error;

      setShowForm(false);
      setShowSuccess(true);
      reset();
      setScreenshotFile(null);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && !showForm && !showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={onClose} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative max-w-lg w-full glass-dark rounded-3xl p-8 z-10 text-center"
            >
              <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>

              <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-gold" />
              </div>

              <h3 className="text-xl font-serif font-bold text-white mb-2">
                Already have an account?
              </h3>
              <p className="text-gray-400 text-sm mb-6">
                Send your registration proof to unlock
                all content for free.
              </p>

              <button
                onClick={() => setShowForm(true)}
                className="btn-gold px-8 py-3 rounded-xl font-semibold w-full"
              >
                Send my registration proof
              </button>
              <button
                onClick={onClose}
                className="text-gray-400 text-sm hover:text-white mt-4 transition-colors"
              >
                Back
              </button>
            </motion.div>
          </motion.div>
        )}

        {isOpen && showForm && !showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={onClose} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative max-w-2xl w-full glass-dark rounded-3xl p-8 z-10 max-h-[90vh] overflow-y-auto"
            >
              <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>

              <h3 className="text-xl font-serif font-bold text-white mb-6">
                Send my registration proof
              </h3>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* First Name */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">First name</label>
                    <input
                      {...register('first_name')}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-gold/50 focus:outline-none transition-colors"
                      placeholder="Your first name"
                    />
                    {errors.first_name && (
                      <p className="text-red-400 text-xs mt-1">{errors.first_name.message}</p>
                    )}
                  </div>

                  {/* Last Name */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Last name</label>
                    <input
                      {...register('last_name')}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-gold/50 focus:outline-none transition-colors"
                      placeholder="Your last name"
                    />
                    {errors.last_name && (
                      <p className="text-red-400 text-xs mt-1">{errors.last_name.message}</p>
                    )}
                  </div>

                  {/* Country */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Country</label>
                    <select
                      {...register('country')}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:border-gold/50 focus:outline-none transition-colors"
                    >
                      <option value="" className="bg-deep-black">Select</option>
                      {countries.map((country) => (
                        <option key={country} value={country} className="bg-deep-black">
                          {country}
                        </option>
                      ))}
                    </select>
                    {errors.country && (
                      <p className="text-red-400 text-xs mt-1">{errors.country.message}</p>
                    )}
                  </div>

                  {/* Platform */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Platform</label>
                    <select
                      {...register('platform')}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:border-gold/50 focus:outline-none transition-colors"
                    >
                      <option value="" className="bg-deep-black">Select</option>
                      <option value="1xbet" className="bg-deep-black">1xBet</option>
                      <option value="betwinner" className="bg-deep-black">BetWinner</option>
                    </select>
                    {errors.platform && (
                      <p className="text-red-400 text-xs mt-1">{errors.platform.message}</p>
                    )}
                  </div>

                  {/* Player ID */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Player ID</label>
                    <input
                      {...register('player_id')}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-gold/50 focus:outline-none transition-colors"
                      placeholder="Your player ID"
                    />
                    {errors.player_id && (
                      <p className="text-red-400 text-xs mt-1">{errors.player_id.message}</p>
                    )}
                  </div>

                  {/* Registration Date */}
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Registration date</label>
                    <input
                      type="date"
                      {...register('registration_date')}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:border-gold/50 focus:outline-none transition-colors"
                    />
                    {errors.registration_date && (
                      <p className="text-red-400 text-xs mt-1">{errors.registration_date.message}</p>
                    )}
                  </div>

                  {/* Screenshot Upload */}
                  <div className="md:col-span-2">
                    <label className="block text-sm text-gray-300 mb-1">Screenshot</label>
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setScreenshotFile(e.target.files?.[0] || null)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-gold/20 file:text-gold hover:file:bg-gold/30 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Comment */}
                  <div className="md:col-span-2">
                    <label className="block text-sm text-gray-300 mb-1">Comment (optional)</label>
                    <textarea
                      {...register('comment')}
                      rows={3}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-gold/50 focus:outline-none transition-colors resize-none"
                      placeholder="Add a comment..."
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || uploading}
                  className="btn-gold px-8 py-3 rounded-xl font-semibold w-full flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {(isSubmitting || uploading) ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Send my proof
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Popup */}
      <SuccessPopup isOpen={showSuccess} onClose={() => { setShowSuccess(false); onClose(); }} />
    </>
  );
}
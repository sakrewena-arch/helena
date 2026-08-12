'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Clock, CheckCircle2, XCircle, Lock, ExternalLink, Copy, Check } from 'lucide-react';
import Link from 'next/link';

export default function SuiviPage() {
  const [playerId, setPlayerId] = useState('');
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerId.trim()) return;
    
    setLoading(true);
    setSearched(true);
    
    try {
      const res = await fetch(`/api/check-request?playerId=${encodeURIComponent(playerId.trim())}`);
      const { request } = await res.json();
      setRequest(request || null);
    } catch (error) {
      setRequest(null);
    } finally {
      setLoading(false);
    }
  };

  const goToAccess = () => {
    if (request?.access_token) {
      window.location.href = `/access/${request.access_token}`;
    }
  };

  const copyAccessLink = () => {
    if (request?.access_token) {
      const link = `${window.location.origin}/access/${request.access_token}`;
      navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4">
        <div className="max-w-lg mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-serif font-bold mb-4">
              Track my <span className="text-gradient">request</span>
            </h1>
            <p className="text-gray-400">
              Enter the last 4 digits of your Player ID to check your request status
            </p>
          </motion.div>

          {/* Search Form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            onSubmit={handleSearch}
            className="glass rounded-2xl p-6 mb-6"
          >
            <div className="flex gap-3">
              <input
                type="text"
                value={playerId}
                onChange={(e) => setPlayerId(e.target.value)}
                placeholder="Ex: 1234"
                maxLength={4}
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-rose-main/50 focus:outline-none text-center text-lg tracking-widest"
              />
              <button
                type="submit"
                disabled={loading || !playerId.trim()}
                className="btn-rose px-6 py-2.5 rounded-xl font-semibold disabled:opacity-50"
              >
                {loading ? '...' : 'View'}
              </button>
            </div>
          </motion.form>

          {/* Result */}
          {searched && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {!request ? (
                <div className="glass rounded-2xl p-8 text-center">
                  <XCircle className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                  <p className="text-gray-400">No request found with this Player ID</p>
                </div>
              ) : (
                <div className="glass rounded-2xl p-8 text-center">
                  {/* Status Icon */}
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
                    request.status === 'approved' ? 'bg-green-500/20' :
                    request.status === 'rejected' ? 'bg-red-500/20' :
                    'bg-yellow-500/20'
                  }`}>
                    {request.status === 'approved' ? (
                      <CheckCircle2 className="w-10 h-10 text-green-400" />
                    ) : request.status === 'rejected' ? (
                      <XCircle className="w-10 h-10 text-red-400" />
                    ) : (
                      <Clock className="w-10 h-10 text-yellow-400" />
                    )}
                  </div>

                  {/* Status Text */}
                  <h3 className="text-xl font-bold text-white mb-2">
                    {request.status === 'approved' ? 'Request approved!' :
                     request.status === 'rejected' ? 'Request rejected' :
                     'Request pending...'}
                  </h3>

                  <p className="text-gray-400 text-sm mb-6">
                    {request.status === 'approved' ? (
                      'Congratulations! Your access is active. Click the link below to access all the content.'
                    ) : request.status === 'rejected' ? (
                      'Your request has been rejected. Please submit new proof of registration.'
                    ) : (
                      'Helena Mimi is personally verifying your registration. This usually takes less than 48 hours.'
                    )}
                  </p>

                  {/* Access Link (if approved) */}
                  {request.status === 'approved' && request.access_token && (
                    <div className="glass-gold rounded-2xl p-4 mb-4">
                      <p className="text-xs text-gray-400 mb-2">Your personal access link:</p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={goToAccess}
                          className="flex-1 btn-rose px-4 py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
                        >
                          <Lock className="w-4 h-4" />
                          Access the content
                        </button>
                        <button
                          onClick={copyAccessLink}
                          className="p-2 rounded-xl bg-white/10 text-gray-300 hover:text-rose-main hover:bg-rose-main/10 transition-all"
                        >
                          {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Request Details */}
                  <div className="text-left space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Name</span>
                      <span className="text-white">{request.first_name} {request.last_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Platform</span>
                      <span className="text-rose-main uppercase">{request.platform}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Country</span>
                      <span className="text-white">{request.country}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Sent date</span>
                      <span className="text-white">{new Date(request.created_at).toLocaleDateString('en-US')}</span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
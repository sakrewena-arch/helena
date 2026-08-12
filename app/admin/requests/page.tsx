'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, CheckCircle2, XCircle, Trash2, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { generateSecureToken } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('validation_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = requests.filter((req) => {
    const matchesSearch = 
      (req.first_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.last_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.player_id || '').includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleValidate = async (id: string) => {
    setActionLoading(id);
    try {
      const token = generateSecureToken(32);
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 72);

      const request = requests.find(r => r.id === id);
      if (!request) return;

      const { error: tokenError } = await supabase.from('access_tokens').insert({
        token,
        request_id: id,
        expires_at: expiresAt.toISOString(),
        is_used: false,
      });

      if (tokenError) throw tokenError;

      const { error: updateError } = await supabase
        .from('validation_requests')
        .update({ status: 'approved' })
        .eq('id', id);

      if (updateError) throw updateError;

      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'approved' } : r));
      toast.success('Demande validee avec succes');
    } catch (error) {
      toast.error('Erreur lors de la validation');
      console.error(error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string) => {
    setActionLoading(id);
    try {
      const { error } = await supabase
        .from('validation_requests')
        .update({ status: 'rejected' })
        .eq('id', id);

      if (error) throw error;

      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' } : r));
      toast.success('Demandee refuse');
    } catch (error) {
      toast.error('Erreur lors du refus');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionLoading(id);
    try {
      const { error } = await supabase
        .from('validation_requests')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setRequests(prev => prev.filter(r => r.id !== id));
      toast.success('Demande supprimee');
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-serif font-bold text-white mb-2">Gestion des demandes</h1>
        <p className="text-gray-400 mb-8">Gerer les demandes d'acces aux contenus</p>
      </motion.div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-gold/50 focus:outline-none text-sm"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'pending', 'approved', 'rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-xl text-sm transition-all ${
                statusFilter === status
                  ? 'bg-gold text-deep-black font-semibold'
                  : 'glass text-gray-300 hover:text-white'
              }`}
            >
              {status === 'all' ? 'Tous' : status === 'pending' ? 'En attente' : status === 'approved' ? 'Valides' : 'Refuses'}
            </button>
          ))}
        </div>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-gold animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-6 py-4 text-gray-400 text-sm font-medium">Nom</th>
                  <th className="text-left px-6 py-4 text-gray-400 text-sm font-medium">Plateforme</th>
                  <th className="text-left px-6 py-4 text-gray-400 text-sm font-medium">ID Joueur</th>
                  <th className="text-left px-6 py-4 text-gray-400 text-sm font-medium">Pays</th>
                  <th className="text-left px-6 py-4 text-gray-400 text-sm font-medium">Statut</th>
                  <th className="text-left px-6 py-4 text-gray-400 text-sm font-medium">Date</th>
                  <th className="text-right px-6 py-4 text-gray-400 text-sm font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <button onClick={() => setSelectedRequest(request)} className="text-white hover:text-gold transition-colors">
                        {request.first_name} {request.last_name}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gold text-sm font-medium uppercase">{request.platform}</span>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-sm">{request.player_id}</td>
                    <td className="px-6 py-4 text-gray-400 text-sm">{request.country}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                        request.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                        request.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {request.status === 'approved' ? 'Valide' : request.status === 'rejected' ? 'Refuse' : 'En attente'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-sm">
                      {new Date(request.created_at).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {request.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleValidate(request.id)}
                              disabled={actionLoading === request.id}
                              className="p-2 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors"
                              title="Valider"
                            >
                              {actionLoading === request.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => handleReject(request.id)}
                              disabled={actionLoading === request.id}
                              className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                              title="Refuser"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleDelete(request.id)}
                          disabled={actionLoading === request.id}
                          className="p-2 rounded-lg bg-gray-500/10 text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredRequests.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400">Aucune demande trouvee</p>
          </div>
        )}
      </div>

      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedRequest(null)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative max-w-lg w-full glass-dark rounded-3xl p-8 z-10"
          >
            <h3 className="text-xl font-serif font-bold text-white mb-6">Details de la demande</h3>
            <div className="space-y-3">
              <div className="flex justify-between"><span className="text-gray-400">Nom</span><span className="text-white">{selectedRequest.first_name} {selectedRequest.last_name}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Pays</span><span className="text-white">{selectedRequest.country}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Plateforme</span><span className="text-gold uppercase">{selectedRequest.platform}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">ID Joueur</span><span className="text-white">{selectedRequest.player_id}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Date d'inscription</span><span className="text-white">{selectedRequest.registration_date}</span></div>
              {selectedRequest.comment && (
                <div className="flex justify-between"><span className="text-gray-400">Commentaire</span><span className="text-white text-sm">{selectedRequest.comment}</span></div>
              )}
              {selectedRequest.screenshot_url && (
                <div className="pt-2">
                  <a href={selectedRequest.screenshot_url} target="_blank" rel="noopener noreferrer" className="text-gold text-sm hover:underline">
                    Voir la capture d'ecran →
                  </a>
                </div>
              )}
            </div>
            <button onClick={() => setSelectedRequest(null)} className="btn-outline px-6 py-2 rounded-xl mt-6 w-full">Fermer</button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
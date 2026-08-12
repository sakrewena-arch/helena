'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Save, Edit2, Plus, Trash2, Loader2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export default function AdminPartnersPage() {
  const [partners, setPartners] = useState<any[]>([]);
  const [bonuses, setBonuses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState({ url: '', promo_code: '' });
  const [newPartner, setNewPartner] = useState({ platform: '', url: '', promo_code: 'H3L3NA' });
  const [newBonus, setNewBonus] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [pRes, bRes] = await Promise.all([
        supabase.from('partner_links').select('*').order('platform', { ascending: true }),
        supabase.from('bonus_items').select('*').order('sort_order', { ascending: true }),
      ]);
      setPartners(pRes.data || []);
      setBonuses(bRes.data || []);
    } catch (e) {
      console.error('Erreur chargement partenaires:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleEditPartner = (p: any) => {
    setEditingId(p.id);
    setEditValues({ url: p.url, promo_code: p.promo_code });
  };

  const handleSavePartner = async (id: string) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('partner_links')
        .update({ url: editValues.url.trim(), promo_code: editValues.promo_code.trim() })
        .eq('id', id);
      if (error) throw error;
      setPartners(prev => prev.map(p => p.id === id ? { ...p, url: editValues.url.trim(), promo_code: editValues.promo_code.trim() } : p));
      setEditingId(null);
      toast.success('Lien mis à jour');
    } catch (e: any) {
      toast.error(e.message || "Erreur lors de la mise à jour");
    } finally {
      setSaving(false);
    }
  };

  const handleAddPartner = async () => {
    if (!newPartner.platform.trim() || !newPartner.url.trim()) return;
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('partner_links')
        .insert({
          platform: newPartner.platform.trim(),
          url: newPartner.url.trim(),
          promo_code: newPartner.promo_code.trim() || 'H3L3NA',
        })
        .select()
        .single();
      if (error) throw error;
      setPartners(prev => [...prev, data]);
      setNewPartner({ platform: '', url: '', promo_code: 'H3L3NA' });
      toast.success('Partenaire ajouté');
    } catch (e: any) {
      toast.error(e.message || "Erreur lors de l'ajout");
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePartner = async (id: string) => {
    if (!confirm('Supprimer ce partenaire ?')) return;
    try {
      const { error } = await supabase.from('partner_links').delete().eq('id', id);
      if (error) throw error;
      setPartners(prev => prev.filter(p => p.id !== id));
      toast.success('Partenaire supprimé');
    } catch (e: any) {
      toast.error(e.message || 'Erreur lors de la suppression');
    }
  };

  const handleAddBonus = async () => {
    if (!newBonus.trim()) return;
    try {
      const nextOrder = bonuses.length ? Math.max(...bonuses.map(b => b.sort_order || 0)) + 1 : 1;
      const { data, error } = await supabase
        .from('bonus_items')
        .insert({ text: newBonus.trim(), visible: true, sort_order: nextOrder })
        .select()
        .single();
      if (error) throw error;
      setBonuses(prev => [...prev, data]);
      setNewBonus('');
      toast.success('Avantage ajouté');
    } catch (e: any) {
      toast.error(e.message || "Erreur lors de l'ajout");
    }
  };

  const handleDeleteBonus = async (id: string) => {
    try {
      const { error } = await supabase.from('bonus_items').delete().eq('id', id);
      if (error) throw error;
      setBonuses(prev => prev.filter(b => b.id !== id));
      toast.success('Avantage supprimé');
    } catch (e: any) {
      toast.error(e.message || 'Erreur lors de la suppression');
    }
  };
return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-serif font-bold text-white mb-2">Gestion des partenaires</h1>
        <p className="text-gray-400 mb-8">Modifiez les liens, le code promo et les avantages</p>
      </motion.div>

      {/* Liens partenaires */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {loading ? (
          <div className="md:col-span-2 flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-gold animate-spin" />
          </div>
        ) : partners.length === 0 ? (
          <div className="md:col-span-2 glass rounded-2xl p-10 text-center text-gray-400">
            Aucun partenaire. Ajoutez-en un ci-dessous.
          </div>
        ) : (
          partners.map((partner) => (
            <div key={partner.id} className="glass rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white uppercase">{partner.platform}</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditPartner(partner)}
                    className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-gold hover:bg-gold/10 transition-all"
                    title="Modifier"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeletePartner(partner.id)}
                    className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {editingId === partner.id ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">URL</label>
                    <input
                      value={editValues.url}
                      onChange={(e) => setEditValues({ ...editValues, url: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white focus:border-gold/50 focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Code promo</label>
                    <input
                      value={editValues.promo_code}
                      onChange={(e) => setEditValues({ ...editValues, promo_code: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white focus:border-gold/50 focus:outline-none text-sm"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSavePartner(partner.id)}
                      disabled={saving}
                      className="btn-gold px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" /> Enregistrer
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="btn-outline px-4 py-2 rounded-xl text-sm flex items-center gap-2"
                    >
                      <X className="w-4 h-4" /> Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <ExternalLink className="w-4 h-4 text-gold" />
                    <a href={partner.url} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-gold transition-colors break-all">
                      {partner.url}
                    </a>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-400">Code promo : </span>
                    <span className="text-gold font-bold">{partner.promo_code}</span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
{/* Ajouter un partenaire */}
      <div className="glass rounded-2xl p-6 mb-8">
        <h2 className="text-xl font-semibold text-white mb-4">Ajouter un partenaire</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            value={newPartner.platform}
            onChange={(e) => setNewPartner({ ...newPartner, platform: e.target.value })}
            placeholder="Plateforme (ex: 1xbet)"
            className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-gold/50 focus:outline-none"
          />
          <input
            value={newPartner.url}
            onChange={(e) => setNewPartner({ ...newPartner, url: e.target.value })}
            placeholder="URL (https://...)"
            className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-gold/50 focus:outline-none"
          />
          <input
            value={newPartner.promo_code}
            onChange={(e) => setNewPartner({ ...newPartner, promo_code: e.target.value })}
            placeholder="Code promo"
            className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-gold/50 focus:outline-none"
          />
        </div>
        <button onClick={handleAddPartner} disabled={saving} className="btn-gold px-6 py-2.5 rounded-xl font-semibold flex items-center gap-2 mt-4 disabled:opacity-50">
          <Plus className="w-4 h-4" /> Ajouter le partenaire
        </button>
      </div>

      {/* Avantages / Bonus */}
      <div className="glass rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Avantages affichés</h2>
        <div className="space-y-2 mb-4">
          {bonuses.length === 0 && !loading && (
            <p className="text-gray-500 text-sm text-center py-4">Aucun avantage. Ajoutez-en un ci-dessous.</p>
          )}
          {bonuses.map((bonus) => (
            <div key={bonus.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
              <span className="w-6 h-6 rounded-full bg-gold/20 flex items-center justify-center text-gold text-xs font-bold">
                {bonus.sort_order || 1}
              </span>
              <span className="text-gray-200 text-sm flex-1">{bonus.text}</span>
              <button
                onClick={() => handleDeleteBonus(bonus.id)}
                className="text-gray-500 hover:text-red-400 transition-colors text-xs"
              >
                Supprimer
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          <input
            value={newBonus}
            onChange={(e) => setNewBonus(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddBonus()}
            placeholder="Nouvel avantage..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-gold/50 focus:outline-none"
          />
          <button onClick={handleAddBonus} className="btn-outline px-6 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2">
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Save, X, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { createSlug } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('gallery_categories')
        .select('*')
        .order('name', { ascending: true });
      if (error) throw error;
      setCategories(data || []);
    } catch (e) {
      console.error('Erreur chargement catégories:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!newCategory.trim()) return;
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('gallery_categories')
        .insert({ name: newCategory.trim(), slug: createSlug(newCategory) })
        .select()
        .single();
      if (error) throw error;
      setCategories(prev => [...prev, data]);
      setNewCategory('');
      toast.success('Catégorie ajoutée');
    } catch (e: any) {
      toast.error(e.message || "Erreur lors de l'ajout (slug déjà utilisé ?)");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat: any) => {
    setEditingId(cat.id);
    setEditName(cat.name);
  };

  const handleSave = async (id: string) => {
    if (!editName.trim()) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('gallery_categories')
        .update({ name: editName.trim(), slug: createSlug(editName) })
        .eq('id', id);
      if (error) throw error;
      setCategories(prev => prev.map(c => c.id === id ? { ...c, name: editName.trim(), slug: createSlug(editName) } : c));
      setEditingId(null);
      toast.success('Catégorie modifiée');
    } catch (e: any) {
      toast.error(e.message || 'Erreur lors de la modification');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette catégorie ?')) return;
    try {
      const { error } = await supabase.from('gallery_categories').delete().eq('id', id);
      if (error) throw error;
      setCategories(prev => prev.filter(c => c.id !== id));
      toast.success('Catégorie supprimée');
    } catch (e: any) {
      toast.error(e.message || 'Erreur lors de la suppression');
    }
  };
return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-serif font-bold text-white mb-2">Gestion des catégories</h1>
        <p className="text-gray-400 mb-8">Créez, modifiez ou supprimez des catégories</p>
      </motion.div>

      {/* Ajouter une catégorie */}
      <div className="glass rounded-2xl p-6 mb-6">
        <div className="flex gap-3">
          <input
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-gold/50 focus:outline-none"
            placeholder="Nouvelle catégorie..."
          />
          <button onClick={handleAdd} disabled={saving} className="btn-gold px-6 py-2.5 rounded-xl font-semibold flex items-center gap-2 disabled:opacity-50">
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>
      </div>

      {/* Liste des catégories */}
      <div className="glass rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-gold animate-spin" />
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-6 py-4 text-gray-400 text-sm font-medium">Nom</th>
                <th className="text-left px-6 py-4 text-gray-400 text-sm font-medium">Slug</th>
                <th className="text-right px-6 py-4 text-gray-400 text-sm font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    {editingId === cat.id ? (
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSave(cat.id)}
                        className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white focus:border-gold/50 focus:outline-none text-sm"
                      />
                    ) : (
                      <span className="text-white">{cat.name}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-sm">{cat.slug}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {editingId === cat.id ? (
                        <>
                          <button onClick={() => handleSave(cat.id)} disabled={saving} className="p-2 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors">
                            <Save className="w-4 h-4" />
                          </button>
                          <button onClick={() => setEditingId(null)} className="p-2 rounded-lg bg-gray-500/10 text-gray-400 hover:bg-gray-500/20 transition-colors">
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => handleEdit(cat)} className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-gold hover:bg-gold/10 transition-colors">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(cat.id)} className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading && categories.length === 0 && (
          <p className="text-center text-gray-500 py-10">Aucune catégorie pour le moment</p>
        )}
      </div>
    </div>
  );
}

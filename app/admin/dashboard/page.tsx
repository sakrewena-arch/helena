'use client';

import { motion } from 'framer-motion';
import { Users, Image, CheckCircle2, XCircle, Eye, Calendar } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    total_requests: 0,
    approved: 0,
    rejected: 0,
    pending: 0,
    total_photos: 0,
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { count: total } = await supabase.from('validation_requests').select('*', { count: 'exact', head: true });
        const { count: approved } = await supabase.from('validation_requests').select('*', { count: 'exact', head: true }).eq('status', 'approved');
        const { count: rejected } = await supabase.from('validation_requests').select('*', { count: 'exact', head: true }).eq('status', 'rejected');
        const { count: pending } = await supabase.from('validation_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending');
        const { count: photos } = await supabase.from('gallery_images').select('*', { count: 'exact', head: true });

        setStats({
          total_requests: total || 0,
          approved: approved || 0,
          rejected: rejected || 0,
          pending: pending || 0,
          total_photos: photos || 0,
        });

        const { data: recent } = await supabase
          .from('validation_requests')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5);

        setRecentActivity(recent || []);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Demandes totales', value: stats.total_requests.toString(), icon: Users, color: 'bg-blue-500/20 text-blue-400' },
    { label: 'Validees', value: stats.approved.toString(), icon: CheckCircle2, color: 'bg-green-500/20 text-green-400' },
    { label: 'Refusees', value: stats.rejected.toString(), icon: XCircle, color: 'bg-red-500/20 text-red-400' },
    { label: 'En attente', value: stats.pending.toString(), icon: Eye, color: 'bg-yellow-500/20 text-yellow-400' },
    { label: 'Photos', value: stats.total_photos.toString(), icon: Image, color: 'bg-purple-500/20 text-purple-400' },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-serif font-bold text-white mb-2">Tableau de bord</h1>
        <p className="text-gray-400 mb-8">Bienvenue dans l'administration</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="glass rounded-2xl p-6">
            <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center mb-4`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-3xl font-bold text-white mb-1">{loading ? '...' : stat.value}</p>
            <p className="text-gray-400 text-sm">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Activite recente</h2>
        <div className="space-y-4">
          {recentActivity.length === 0 && !loading && (
            <p className="text-gray-500 text-sm text-center py-4">Aucune activite pour le moment</p>
          )}
          {recentActivity.map((activity) => (
            <div key={activity.id} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
              <div>
                <p className="text-white text-sm">
                  {activity.first_name} {activity.last_name} - {activity.platform}
                </p>
                <p className="text-gray-500 text-xs">
                  Statut: {activity.status === 'pending' ? 'En attente' : activity.status === 'approved' ? 'Valide' : 'Refuse'}
                </p>
              </div>
              <span className="text-gray-500 text-xs">
                {new Date(activity.created_at).toLocaleDateString('fr-FR')}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
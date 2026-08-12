'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader2, Trash2, Heart, MessageCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';

interface ChatMessage {
  id: string;
  pseudo: string;
  message: string;
  is_admin: boolean;
  created_at: string;
}

export default function AdminChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let channel: any = null;

    const loadMessages = async () => {
      try {
        const { data, error } = await supabase
          .from('chat_messages')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(200);
        if (error) throw error;
        setMessages((data || []).reverse());
      } catch (err) {
        console.error('Erreur chargement chat:', err);
      } finally {
        setLoading(false);
      }
    };
    loadMessages();

    if (typeof supabase.channel === 'function') {
      channel = supabase
        .channel('admin-chat-live')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'chat_messages' },
          (payload: RealtimePostgresChangesPayload<ChatMessage>) => {
            setMessages((prev) => [...prev, payload.new as ChatMessage]);
          }
        )
        .subscribe();
    }

    return () => {
      if (channel && typeof channel.unsubscribe === 'function') {
        channel.unsubscribe();
      }
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = newMessage.trim().slice(0, 500);
    if (!text || sending) return;
    setSending(true);
    try {
      const { error } = await supabase.from('chat_messages').insert({
        pseudo: 'Helena',
        message: text,
        is_admin: true,
      });
      if (error) throw error;
      setNewMessage('');
    } catch (err) {
      console.error('Erreur envoi:', err);
      toast.error("Erreur lors de l'envoi");
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce message ?')) return;
    try {
      const { error } = await supabase.from('chat_messages').delete().eq('id', id);
      if (error) throw error;
      setMessages((prev) => prev.filter((m) => m.id !== id));
      toast.success('Message supprimé');
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return (
      d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) +
      ' ' +
      d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
    );
  };
return (
    <div className="h-full flex flex-col">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-serif font-bold text-white mb-2">Modération du chat</h1>
        <p className="text-gray-400 mb-6">
          Consultez les messages, répondez aux utilisateurs et supprimez les messages indésirables.
        </p>
      </motion.div>

      <div className="glass rounded-2xl flex flex-col flex-1 overflow-hidden min-h-[400px]">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ maxHeight: '55vh' }}>
          {loading ? (
            <div className="flex items-center justify-center h-full py-10">
              <Loader2 className="w-6 h-6 text-gold animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 text-sm gap-2">
              <MessageCircle className="w-10 h-10 text-gray-600" />
              <p>Aucun message pour le moment.</p>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex ${m.is_admin ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                    m.is_admin ? 'bg-gold/20 border border-gold/40' : 'bg-white/5 border border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {m.is_admin && <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" />}
                    <span className={`text-xs font-bold ${m.is_admin ? 'text-rose-main-light' : 'text-gray-300'}`}>
                      {m.is_admin ? 'Helena' : m.pseudo}
                    </span>
                    <span className="text-[10px] text-gray-500">{formatTime(m.created_at)}</span>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="ml-1 text-gray-500 hover:text-red-400 transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-white text-sm break-words whitespace-pre-wrap">{m.message}</p>
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="flex gap-3 p-4 border-t border-white/5">
          <input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            maxLength={500}
            placeholder="Répondre aux utilisateurs..."
            className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-gold/50 focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            className="btn-gold px-6 py-3 rounded-xl font-semibold flex items-center gap-2 disabled:opacity-50 shrink-0"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Envoyer
          </button>
        </form>
      </div>
    </div>
  );
}

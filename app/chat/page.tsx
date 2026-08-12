'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader2, User, MessageCircle, Lock, Sparkles, Heart } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAccess } from '@/hooks/use-access';
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';

interface ChatMessage {
  id: string;
  pseudo: string;
  message: string;
  is_admin?: boolean;
  created_at: string;
}

export default function ChatPage() {
  const { isUnlocked } = useAccess();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [pseudo, setPseudo] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [editingPseudo, setEditingPseudo] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Pseudo sauvegardé dans localStorage
  useEffect(() => {
    if (!isUnlocked) return;
    try {
      const saved = localStorage.getItem('chat_pseudo');
      if (saved) {
        setPseudo(saved);
      } else {
        setEditingPseudo(true);
      }
    } catch {
      setEditingPseudo(true);
    }
  }, [isUnlocked]);

  // Charger les messages + abonnement temps réel
  useEffect(() => {
    if (!isUnlocked) return;
    let channel: any = null;

    const loadMessages = async () => {
      try {
        const { data, error } = await supabase
          .from('chat_messages')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100);
        if (error) throw error;
        setMessages((data || []).reverse());
      } catch (err) {
        console.error('Error loading chat:', err);
      } finally {
        setLoading(false);
      }
    };
    loadMessages();

    if (typeof supabase.channel === 'function') {
      channel = supabase
        .channel('public:chat_messages')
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
  }, [isUnlocked]);

  // Défilement automatique vers le bas
  useEffect(() => {
    if (!isUnlocked) return;
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isUnlocked]);

  const savePseudo = () => {
    const clean = pseudo.trim().slice(0, 20) || 'Anonyme';
    setPseudo(clean);
    try {
      localStorage.setItem('chat_pseudo', clean);
    } catch {}
    setEditingPseudo(false);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = newMessage.trim().slice(0, 500);
    if (!text || sending) return;
    setSending(true);
    try {
      const { error } = await supabase.from('chat_messages').insert({
        pseudo: pseudo.trim().slice(0, 20) || 'Anonyme',
        message: text,
      });
      if (error) throw error;
      setNewMessage('');
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const day = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    const today = new Date().toDateString() === d.toDateString();
    return today ? time : `${time} · ${day}`;
  };

  const isMine = (m: ChatMessage) => m.pseudo === pseudo && pseudo !== '';


  if (!isUnlocked) {
    return (
      <div className="pt-24 pb-8">
        <div className="container mx-auto px-4 max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="text-3xl">💬</span>
              <h1 className="text-4xl md:text-5xl font-serif font-bold">
                Chat <span className="text-gradient">with me</span>
              </h1>
              <span className="text-2xl">🔞</span>
            </div>
            <p className="text-gray-400 max-w-xl mx-auto">
              Talk directly with all users. 18+ only.
            </p>
          </motion.div>

          <div className="glass rounded-3xl p-10 text-center">
            <div className="relative inline-block mb-6">
              <MessageCircle className="w-16 h-16 text-rose/30" />
              <Lock className="w-7 h-7 text-rose absolute -bottom-1 -right-2" />
            </div>
            <h2 className="text-xl font-serif font-bold text-white mb-2">Chat is locked 🔒</h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Register with one of our partners to unlock the chat and talk with all users.
            </p>
            <Link href="/" className="btn-rose px-8 py-3 rounded-xl font-semibold inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Unlock access
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <div className="w-16 h-16 rounded-full bg-rose/10 flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-8 h-8 text-rose" />
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">
            Chat <span className="text-gradient">communautaire</span>
          </h1>
          <p className="text-gray-400 max-w-xl mx-auto">
            Discutez directement avec tous les utilisateurs. Un chat ouvert à tous !
          </p>
        </motion.div>

        {/* Pseudo */}
        <div className="glass rounded-2xl px-4 py-3 mb-4 flex items-center gap-3">
          <User className="w-4 h-4 text-rose shrink-0" />
          {editingPseudo ? (
            <div className="flex items-center gap-2 flex-1">
              <input
                value={pseudo}
                onChange={(e) => setPseudo(e.target.value)}
                maxLength={20}
                placeholder="Your nickname..."
                onKeyDown={(e) => e.key === 'Enter' && savePseudo()}
                className="flex-1 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-rose-main/50 focus:outline-none text-sm"
              />
              <button onClick={savePseudo} className="btn-gold px-4 py-1.5 rounded-lg text-xs font-semibold shrink-0">
                OK
              </button>
            </div>
          ) : (
            <>
              <span className="text-gray-400 text-sm">Vous parlez en tant que</span>
              <span className="text-white font-semibold text-sm">{pseudo}</span>
              <button
                onClick={() => setEditingPseudo(true)}
                className="text-rose text-xs hover:underline ml-auto"
              >
                changer
              </button>
            </>
          )}
        </div>

        {/* Messages */}
        <div className="glass rounded-2xl h-[calc(100vh-24rem)] min-h-[320px] overflow-y-auto p-4 mb-4">
          {loading ? (
            <div className="flex items-center justify-center h-full py-10">
              <Loader2 className="w-6 h-6 text-rose animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 text-sm gap-2">
              <MessageCircle className="w-10 h-10 text-gray-600" />
              <p>Aucun message pour le moment.</p>
              <p>Soyez le premier à écrire !</p>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.is_admin ? 'justify-start' : isMine(m) ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                      m.is_admin
                        ? 'bg-gradient-to-br from-rose/25 to-rose/5 border border-rose/40'
                        : isMine(m)
                        ? 'bg-rose/20 border border-rose/30'
                        : 'bg-white/5 border border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {m.is_admin && (
                        <span className="flex items-center gap-1 text-rose-light text-xs font-bold">
                          <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" /> Helena
                        </span>
                      )}
                      {!m.is_admin && (
                        <span className={`text-xs font-bold ${isMine(m) ? 'text-rose-light' : 'text-rose'}`}>
                          {m.pseudo}
                        </span>
                      )}
                      <span className="text-[10px] text-gray-500">{formatTime(m.created_at)}</span>
                    </div>
                    <p className="text-white text-sm break-words whitespace-pre-wrap">{m.message}</p>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="flex gap-3">
          <input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            maxLength={500}
            placeholder="Write your message..."
            className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-rose-main/50 focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            className="btn-rose px-6 py-3 rounded-xl font-semibold flex items-center gap-2 disabled:opacity-50 shrink-0"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}

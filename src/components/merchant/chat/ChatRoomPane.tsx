'use client';

import {
  ArrowLeft,
  Send,
  User,
  Bike,
  MessageSquare,
  Package,
  Loader2,
  SendHorizontal,
} from 'lucide-react';
import { ChatThreadItem } from './ChatThreadList';

export interface ChatMessageBubble {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
  isMine: boolean;
}

const QUICK_REPLIES = [
  'Pesanan sedang kami siapkan ya kak',
  'Siap, ditunggu kurirnya di toko',
  'Mohon ditunggu sebentar ya, antrean ramai',
  'Pesanan sudah siap dijemput kurir',
];

interface ChatRoomPaneProps {
  thread: ChatThreadItem | null;
  messages: ChatMessageBubble[];
  draft: string;
  sending: boolean;
  onChangeDraft: (v: string) => void;
  onSend: (textToSend?: string) => void;
  onBackMobile: () => void;
}

export default function ChatRoomPane({
  thread,
  messages,
  draft,
  sending,
  onChangeDraft,
  onSend,
  onBackMobile,
}: ChatRoomPaneProps) {
  if (!thread) {
    return (
      <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-2xs py-16 px-6 flex flex-col items-center justify-center text-center space-y-2.5">
        <div className="w-14 h-14 rounded-2xl bg-[#E6F7E8] text-[#00AA13] flex items-center justify-center">
          <MessageSquare className="w-7 h-7" />
        </div>
        <p className="text-sm font-extrabold text-[#1F1F1F]">Pilih Obrolan di Samping</p>
        <p className="text-xs text-zinc-500 max-w-xs">
          Komunikasi langsung dengan pembeli atau kurir yang mengantar pesanan toko kamu.
        </p>
      </div>
    );
  }

  const isDriver = thread.partnerRole === 'driver';

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    onSend();
  };

  return (
    <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-2xs overflow-hidden">
      {/* Header Lawan Bicara */}
      <div className="px-4 py-3.5 border-b border-zinc-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackMobile}
            className="lg:hidden w-8 h-8 rounded-full bg-zinc-100 hover:bg-[#E6F7E8] text-[#1F1F1F] hover:text-[#00AA13] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <span
            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
              isDriver
                ? 'bg-amber-50 text-amber-600 border border-amber-200'
                : 'bg-sky-50 text-sky-600 border border-sky-200'
            }`}
          >
            {isDriver ? <Bike className="w-4 h-4" /> : <User className="w-4 h-4" />}
          </span>

          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
              {thread.partnerName}
            </p>
            <div className="flex items-center gap-1.5">
              <span
                className={`text-[10px] font-extrabold ${
                  isDriver ? 'text-amber-600' : 'text-sky-600'
                }`}
              >
                {isDriver ? 'Mitra Kurir' : 'Pelanggan'}
              </span>
              {thread.orderId && (
                <>
                  <span className="text-zinc-300">•</span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold text-zinc-500">
                    <Package className="w-3 h-3 text-[#00AA13]" />
                    Order #{String(thread.orderId).slice(0, 8).toUpperCase()}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Area Gelembung Pesan (Mengalir natural tanpa inner scroll) */}
      <div className="p-4 space-y-2.5 bg-zinc-50/50 min-h-[220px]">
        {messages.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-1.5 text-zinc-500">
            <SendHorizontal className="w-6 h-6 text-[#00AA13]" />
            <p className="text-xs font-extrabold text-[#1F1F1F]">Mulai Percakapan</p>
            <p className="text-[11px] max-w-xs">
              Gunakan tombol balasan cepat di bawah atau ketik pesan untuk menghubungi{' '}
              {isDriver ? 'kurir' : 'pembeli'}.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.isMine ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[82%] sm:max-w-[75%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-2xs ${
                  msg.isMine
                    ? 'bg-[#00AA13] text-white rounded-br-sm font-medium'
                    : 'bg-white text-[#1F1F1F] border border-zinc-200/80 rounded-bl-sm'
                }`}
              >
                {msg.content}
              </div>
              <span className="text-[9px] text-zinc-400 mt-1 px-1">
                {new Date(msg.createdAt).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Template Balasan Cepat */}
      <div className="px-3.5 pt-2.5 pb-1.5 border-t border-zinc-100 bg-white flex flex-wrap items-center gap-1.5">
        {QUICK_REPLIES.map((qr) => (
          <button
            key={qr}
            type="button"
            disabled={sending}
            onClick={() => onSend(qr)}
            className="px-2.5 py-1 rounded-full bg-[#E6F7E8] hover:bg-[#00AA13] text-[#00AA13] hover:text-white border border-[#00AA13]/25 text-[10px] font-extrabold transition cursor-pointer"
          >
            {qr}
          </button>
        ))}
      </div>

      {/* Input Kirim Pesan */}
      <form onSubmit={handleFormSubmit} className="p-3 bg-white flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => onChangeDraft(e.target.value)}
          placeholder="Tulis pesan untuk pembeli atau kurir..."
          className="flex-1 px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-2xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13] focus:ring-2 focus:ring-[#00AA13]/15 focus:bg-white"
        />
        <button
          type="submit"
          disabled={!draft.trim() || sending}
          className="w-10 h-10 rounded-2xl bg-[#00AA13] hover:bg-[#009410] text-white flex items-center justify-center shadow-xs transition cursor-pointer shrink-0 disabled:opacity-40"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
}
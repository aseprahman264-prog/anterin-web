'use client';

import {
  Search,
  User,
  Bike,
  MessageCircle,
  Package,
} from 'lucide-react';

export interface ChatThreadItem {
  id: string;
  orderId?: string | null;
  partnerId: string;
  partnerName: string;
  partnerRole: 'customer' | 'driver';
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export type ChatRoleFilter = 'all' | 'customer' | 'driver';

interface ChatThreadListProps {
  threads: ChatThreadItem[];
  selectedThreadId: string | null;
  roleFilter: ChatRoleFilter;
  search: string;
  onChangeRoleFilter: (f: ChatRoleFilter) => void;
  onChangeSearch: (q: string) => void;
  onSelectThread: (thread: ChatThreadItem) => void;
}

export default function ChatThreadList({
  threads,
  selectedThreadId,
  roleFilter,
  search,
  onChangeRoleFilter,
  onChangeSearch,
  onSelectThread,
}: ChatThreadListProps) {
  return (
    <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-2xs overflow-hidden">
      {/* Pencarian & Filter Peran */}
      <div className="p-3.5 border-b border-zinc-100 space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#00AA13] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Cari nama pembeli, kurir, atau order..."
            className="w-full pl-9 pr-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-[#1F1F1F] focus:outline-none focus:border-[#00AA13] focus:ring-2 focus:ring-[#00AA13]/15 focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-3 gap-1.5 bg-zinc-100 p-1 rounded-xl">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'customer', label: 'Pembeli' },
              { id: 'driver', label: 'Kurir' },
            ] as { id: ChatRoleFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeRoleFilter(tab.id)}
              className={`py-1.5 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                roleFilter === tab.id
                  ? 'bg-[#00AA13] text-white shadow-2xs'
                  : 'text-zinc-500 hover:text-[#1F1F1F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Percakapan (Mengalir natural tanpa inner scroll) */}
      <div className="divide-y divide-zinc-100">
        {threads.length === 0 ? (
          <div className="py-12 px-6 flex flex-col items-center justify-center text-center space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-[#E6F7E8] text-[#00AA13] flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <p className="text-xs font-extrabold text-[#1F1F1F]">Belum Ada Obrolan</p>
            <p className="text-[11px] text-zinc-500 max-w-[220px]">
              Pesan dari pembeli atau kurir saat pesanan berlangsung akan muncul di sini.
            </p>
          </div>
        ) : (
          threads.map((item) => {
            const isSelected = selectedThreadId === item.id;
            const isDriver = item.partnerRole === 'driver';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectThread(item)}
                className={`w-full p-3.5 text-left flex items-start gap-3 transition cursor-pointer ${
                  isSelected ? 'bg-[#E6F7E8]/80' : 'hover:bg-zinc-50/80'
                }`}
              >
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    isDriver
                      ? 'bg-amber-50 text-amber-600 border border-amber-200'
                      : 'bg-sky-50 text-sky-600 border border-sky-200'
                  }`}
                >
                  {isDriver ? <Bike className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </span>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <p className="text-xs font-extrabold text-[#1F1F1F] truncate">
                      {item.partnerName}
                    </p>
                    <span className="text-[10px] text-zinc-400 shrink-0">
                      {new Date(item.lastMessageAt).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold ${
                        isDriver
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {isDriver ? 'Kurir' : 'Pembeli'}
                    </span>

                    {item.orderId && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold text-zinc-500">
                        <Package className="w-2.5 h-2.5 text-[#00AA13]" />
                        #{String(item.orderId).slice(0, 6).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] text-zinc-500 truncate">
                      {item.lastMessage || 'Ketuk untuk mulai chat...'}
                    </p>
                    {item.unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[9px] font-extrabold shrink-0">
                        {item.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
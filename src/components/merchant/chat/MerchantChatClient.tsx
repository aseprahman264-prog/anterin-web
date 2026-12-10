/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import { MessageCircle } from 'lucide-react';
import ChatThreadList, { ChatRoleFilter, ChatThreadItem } from './ChatThreadList';
import ChatRoomPane, { ChatMessageBubble } from './ChatRoomPane';

export default function MerchantChatClient() {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string>('');
  const [merchantId, setMerchantId] = useState<string>('');

  const [threads, setThreads] = useState<ChatThreadItem[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [messagesMap, setMessagesMap] = useState<Record<string, ChatMessageBubble[]>>({});

  const [roleFilter, setRoleFilter] = useState<ChatRoleFilter>('all');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [mobileShowRoom, setMobileShowRoom] = useState(false);

  const loadChatData = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }
    setUserId(user.id);

    const { data: mData } = await supabase
      .from('merchants')
      .select('id')
      .eq('owner_id', user.id)
      .maybeSingle();

    if (!mData) {
      setLoading(false);
      return;
    }
    setMerchantId(mData.id);

    // 1. Ambil daftar pesanan toko terbaru
    const { data: ordersData } = await supabase
      .from('orders')
      .select('*, profiles(full_name)')
      .eq('merchant_id', mData.id)
      .order('created_at', { ascending: false })
      .limit(30);

    // 2. Ambil pesan dari order_messages atau messages
    const orderIds = (ordersData || []).map((o: any) => o.id);
    let rawMessages: any[] = [];

    if (orderIds.length > 0) {
      const { data: omData, error: omErr } = await supabase
        .from('order_messages')
        .select('*')
        .in('order_id', orderIds)
        .order('created_at', { ascending: true });

      if (!omErr && Array.isArray(omData)) {
        rawMessages = omData;
      } else {
        const { data: mRows, error: mErr } = await supabase
          .from('messages')
          .select('*')
          .in('order_id', orderIds)
          .order('created_at', { ascending: true });

        if (!mErr && Array.isArray(mRows)) {
          rawMessages = mRows;
        }
      }
    }

    // Deduplikasi: 1 thread per lawan bicara unik (customerId / driverId)
    const threadMap = new Map<string, ChatThreadItem>();
    const msgAccumulator: Record<string, ChatMessageBubble[]> = {};
    const seenMessageIds = new Set<string>();

    (ordersData || []).forEach((order: any) => {
      const custId = String(order.customer_id || order.user_id || `order-cust-${order.id}`);
      const custThreadKey = `customer:${custId}`;
      const custName =
        order.profiles?.full_name || order.customer_name || 'Pelanggan ANTERiN';

      const driverId = order.driver_id ? String(order.driver_id) : null;
      const drvThreadKey = driverId ? `driver:${driverId}` : null;

      // Filter pesan milik order ini dan pisahkan strictly antara room Pembeli vs Kurir
      const orderMsgs = rawMessages.filter((m) => String(m.order_id) === String(order.id));

      orderMsgs.forEach((m: any) => {
        const msgId = String(m.id);
        if (seenMessageIds.has(msgId)) return;
        seenMessageIds.add(msgId);

        const senderId = String(m.sender_id || '');
        const senderRole = String(m.sender_role || '').toLowerCase();
        const targetRole = String(m.target_role || m.recipient_role || '').toLowerCase();

        const isDriverMessage =
          drvThreadKey !== null &&
          (senderRole === 'driver' ||
            targetRole === 'driver' ||
            (driverId !== null && senderId === driverId));

        const targetKey = isDriverMessage && drvThreadKey ? drvThreadKey : custThreadKey;

        const bubble: ChatMessageBubble = {
          id: msgId,
          senderId,
          content: String(m.content || m.message || m.text || ''),
          createdAt: m.created_at || new Date().toISOString(),
          isMine: senderId === String(user.id),
        };

        if (!msgAccumulator[targetKey]) msgAccumulator[targetKey] = [];
        msgAccumulator[targetKey].push(bubble);
      });

      // Daftarkan thread Pembeli (1x per pembeli unik, pakai order terbaru)
      if (!threadMap.has(custThreadKey)) {
        const msgs = msgAccumulator[custThreadKey] || [];
        const last = msgs[msgs.length - 1];
        threadMap.set(custThreadKey, {
          id: custThreadKey,
          orderId: order.id,
          partnerId: custId,
          partnerName: custName,
          partnerRole: 'customer',
          lastMessage: last ? last.content : '',
          lastMessageAt: last ? last.createdAt : order.created_at,
          unreadCount: 0,
        });
      }

      // Daftarkan thread Kurir jika ada (1x per kurir unik)
      if (drvThreadKey && driverId && !threadMap.has(drvThreadKey)) {
        const msgs = msgAccumulator[drvThreadKey] || [];
        const last = msgs[msgs.length - 1];
        threadMap.set(drvThreadKey, {
          id: drvThreadKey,
          orderId: order.id,
          partnerId: driverId,
          partnerName: order.driver_name || 'Mitra Kurir ANTERiN',
          partnerRole: 'driver',
          lastMessage: last ? last.content : '',
          lastMessageAt: last ? last.createdAt : order.created_at,
          unreadCount: 0,
        });
      }
    });

    // Urutkan pesan kronologis di setiap thread & perbarui preview pesan terakhir
    const builtThreads = Array.from(threadMap.values()).map((t) => {
      const sortedMsgs = (msgAccumulator[t.id] || []).sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      msgAccumulator[t.id] = sortedMsgs;
      const latest = sortedMsgs[sortedMsgs.length - 1];
      return latest
        ? { ...t, lastMessage: latest.content, lastMessageAt: latest.createdAt }
        : t;
    });

    builtThreads.sort(
      (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
    );

    setThreads(builtThreads);
    setMessagesMap(msgAccumulator);
    if (builtThreads.length > 0) {
      setSelectedThreadId((prev) =>
        prev && builtThreads.some((t) => t.id === prev) ? prev : builtThreads[0].id
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadChatData();
    })();
    return () => {
      active = false;
    };
  }, [loadChatData]);

  // Realtime listener untuk pesan baru
  useEffect(() => {
    if (!merchantId) return;

    const channel = supabase
      .channel(`merchant-chat-${merchantId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'order_messages' },
        () => {
          void loadChatData();
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        () => {
          void loadChatData();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [merchantId, loadChatData]);

  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      if (roleFilter !== 'all' && t.partnerRole !== roleFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = t.partnerName.toLowerCase().includes(q);
        const matchOrder = String(t.orderId || '').toLowerCase().includes(q);
        return matchName || matchOrder;
      }
      return true;
    });
  }, [threads, roleFilter, search]);

  const selectedThread = useMemo(
    () => threads.find((t) => t.id === selectedThreadId) || null,
    [threads, selectedThreadId]
  );

  const handleSelectThread = (thread: ChatThreadItem) => {
    setSelectedThreadId(thread.id);
    setMobileShowRoom(true);
  };

  const handleSendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? draft).trim();
    if (!content || !selectedThread || !userId || sending) return;

    setSending(true);
    if (!textOverride) setDraft('');

    const tempId = `local-${Date.now()}`;
    const optimisticBubble: ChatMessageBubble = {
      id: tempId,
      senderId: userId,
      content,
      createdAt: new Date().toISOString(),
      isMine: true,
    };

    setMessagesMap((prev) => ({
      ...prev,
      [selectedThread.id]: [...(prev[selectedThread.id] || []), optimisticBubble],
    }));
    setThreads((prev) =>
      prev.map((t) =>
        t.id === selectedThread.id
          ? { ...t, lastMessage: content, lastMessageAt: optimisticBubble.createdAt }
          : t
      )
    );

    try {
      if (selectedThread.orderId) {
        const { data: insertedRow, error: omErr } = await supabase
          .from('order_messages')
          .insert({
            order_id: selectedThread.orderId,
            sender_id: userId,
            sender_role: 'merchant',
            target_role: selectedThread.partnerRole,
            content,
          })
          .select()
          .single();

        if (!omErr && insertedRow) {
          // Ganti pesan lokal dengan ID database asli agar tidak dobel saat realtime masuk
          setMessagesMap((prev) => ({
            ...prev,
            [selectedThread.id]: (prev[selectedThread.id] || []).map((m) =>
              m.id === tempId ? { ...m, id: String(insertedRow.id) } : m
            ),
          }));
        } else if (omErr) {
          const { data: fbRow } = await supabase
            .from('messages')
            .insert({
              order_id: selectedThread.orderId,
              sender_id: userId,
              content,
            })
            .select()
            .single();

          if (fbRow) {
            setMessagesMap((prev) => ({
              ...prev,
              [selectedThread.id]: (prev[selectedThread.id] || []).map((m) =>
                m.id === tempId ? { ...m, id: String(fbRow.id) } : m
              ),
            }));
          }
        }
      }
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat pesan toko..." />;
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman Identik dengan Card Header Kelola Pesanan */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex items-center justify-between gap-3 overflow-hidden">
        <MessageCircle
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
        />

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                Pesan &amp; Obrolan Toko
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0 tabular-nums">
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                {threads.length} Obrolan
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Koordinasi langsung dengan pembeli dan kurir pengantar pesanan
            </p>
          </div>
        </div>
      </div>

      {/* Layout 2 Kolom (Mengalir natural tanpa inner scroll panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className={`lg:col-span-5 ${mobileShowRoom ? 'hidden lg:block' : 'block'}`}>
          <ChatThreadList
            threads={filteredThreads}
            selectedThreadId={selectedThreadId}
            roleFilter={roleFilter}
            search={search}
            onChangeRoleFilter={setRoleFilter}
            onChangeSearch={setSearch}
            onSelectThread={handleSelectThread}
          />
        </div>

        <div className={`lg:col-span-7 ${mobileShowRoom ? 'block' : 'hidden lg:block'}`}>
          <ChatRoomPane
            thread={selectedThread}
            messages={selectedThread ? messagesMap[selectedThread.id] || [] : []}
            draft={draft}
            sending={sending}
            onChangeDraft={setDraft}
            onSend={handleSendMessage}
            onBackMobile={() => setMobileShowRoom(false)}
          />
        </div>
      </div>
    </div>
  );
}
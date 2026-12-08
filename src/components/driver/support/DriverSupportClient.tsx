'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import SupportHeroHeader from './SupportHeroHeader';
import SupportFaqSection from './SupportFaqSection';
import SupportTicketForm, { NewSupportTicketPayload } from './SupportTicketForm';
import SupportTicketHistory, { SupportTicketRecord } from './SupportTicketHistory';

async function fetchSupportTickets() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('driver_support_tickets')
    .select('*')
    .eq('driver_id', user.id)
    .order('created_at', { ascending: false })
    .limit(25);

  return {
    userId: user.id,
    tickets: (data as SupportTicketRecord[]) || [],
  };
}

export default function DriverSupportClient() {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState('');
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    confirmText: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    variant: 'info',
    title: '',
    message: '',
    confirmText: 'OK',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      const snap = await fetchSupportTickets();
      if (!isMounted) return;
      if (snap) {
        setUserId(snap.userId);
        setTickets(snap.tickets);
      }
      setLoading(false);
    };

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmitTicket = async (payload: NewSupportTicketPayload): Promise<boolean> => {
    if (!userId || submitting) return false;
    setSubmitting(true);

    try {
      const { data: inserted, error } = await supabase
        .from('driver_support_tickets')
        .insert({
          driver_id: userId,
          category: payload.category,
          order_code: payload.orderCode || null,
          subject: payload.subject,
          description: payload.description,
          status: 'open',
        })
        .select()
        .single();

      if (error) throw error;

      if (inserted) {
        setTickets((prev) => [inserted as SupportTicketRecord, ...prev]);
      }

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Laporan Berhasil Terkirim',
        message: 'Tiket bantuanmu sudah diterima tim ANTERiN dan akan segera ditindaklanjuti.',
        confirmText: 'Siap!',
        onConfirm: closeModal,
      });

      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal mengirim tiket bantuan.';
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Pengiriman Gagal',
        message: msg,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const openTicketsCount = tickets.filter((t) => t.status !== 'resolved').length;

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex items-center justify-center">
        <AnterinLoader message="Memuat pusat bantuan..." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SupportHeroHeader openTicketsCount={openTicketsCount} />

      <SupportFaqSection />

      <SupportTicketForm submitting={submitting} onSubmitTicket={handleSubmitTicket} />

      <SupportTicketHistory tickets={tickets} />

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}
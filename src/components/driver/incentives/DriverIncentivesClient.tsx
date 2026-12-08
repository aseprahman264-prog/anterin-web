'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import IncentivesHeroHeader from './IncentivesHeroHeader';
import IncentiveMissionsList, { IncentiveProgramItem } from './IncentiveMissionsList';
import IncentiveClaimsHistory, { IncentiveClaimRecord } from './IncentiveClaimsHistory';

const FALLBACK_PROGRAMS: IncentiveProgramItem[] = [
  {
    id: 'default-5',
    title: 'Pemanasan Pagi & Siang',
    description: 'Selesaikan 5 pengantaran dalam sehari untuk klaim bonus cepat.',
    targetOrders: 5,
    bonusAmount: 10000,
    periodType: 'daily',
  },
  {
    id: 'default-10',
    title: 'Pejuang Gacor Harian',
    description: 'Tuntaskan 10 order sukses dalam sehari untuk bonus ekstra.',
    targetOrders: 10,
    bonusAmount: 25000,
    periodType: 'daily',
  },
  {
    id: 'default-15',
    title: 'Sultan ANTERiN 15 Order',
    description: 'Capai 15 pengantaran tuntas dalam sehari tanpa pembatalan.',
    targetOrders: 15,
    bonusAmount: 45000,
    periodType: 'daily',
  },
];

async function fetchIncentiveSnapshot() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const todayStr = now.toISOString().slice(0, 10);

  const [ordersRes, progRes, claimsRes] = await Promise.all([
    supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('driver_id', user.id)
      .in('status', ['completed', 'delivered'])
      .gte('created_at', startOfToday),
    supabase
      .from('driver_incentive_programs')
      .select('*')
      .eq('is_active', true)
      .order('target_orders', { ascending: true }),
    supabase
      .from('driver_incentive_claims')
      .select('*')
      .eq('driver_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  const programs: IncentiveProgramItem[] =
    progRes.data && progRes.data.length > 0
      ? progRes.data.map((p: Record<string, unknown>) => ({
          id: String(p.id),
          title: String(p.title),
          description: String(p.description),
          targetOrders: Number(p.target_orders),
          bonusAmount: Number(p.bonus_amount),
          periodType: (p.period_type as 'daily' | 'weekly') || 'daily',
        }))
      : FALLBACK_PROGRAMS;

  const claims: IncentiveClaimRecord[] = (claimsRes.data || []).map(
    (c: Record<string, unknown>) => ({
      id: String(c.id),
      programTitle: String(c.program_title),
      bonusAmount: Number(c.bonus_amount),
      claimDate: String(c.claim_date || c.created_at),
      status: String(c.status || 'credited'),
    })
  );

  const todayClaimedIds = (claimsRes.data || [])
    .filter((c: Record<string, unknown>) => String(c.claim_date || '').startsWith(todayStr))
    .map((c: Record<string, unknown>) => String(c.program_id || c.program_title));

  return {
    userId: user.id,
    todayCompleted: ordersRes.count || 0,
    programs,
    claims,
    todayClaimedIds,
  };
}

export default function DriverIncentivesClient() {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState('');
  const [todayCompleted, setTodayCompleted] = useState(0);
  const [programs, setPrograms] = useState<IncentiveProgramItem[]>(FALLBACK_PROGRAMS);
  const [claims, setClaims] = useState<IncentiveClaimRecord[]>([]);
  const [claimedIds, setClaimedIds] = useState<string[]>([]);
  const [claimingId, setClaimingId] = useState<string | null>(null);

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
      const snap = await fetchIncentiveSnapshot();
      if (!isMounted) return;
      if (snap) {
        setUserId(snap.userId);
        setTodayCompleted(snap.todayCompleted);
        setPrograms(snap.programs);
        setClaims(snap.claims);
        setClaimedIds(snap.todayClaimedIds);
      }
      setLoading(false);
    };

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleClaim = async (program: IncentiveProgramItem) => {
    if (!userId || todayCompleted < program.targetOrders || claimingId) return;
    setClaimingId(program.id);

    try {
      const todayStr = new Date().toISOString().slice(0, 10);
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        program.id
      );

      const { data: inserted, error } = await supabase
        .from('driver_incentive_claims')
        .insert({
          driver_id: userId,
          program_id: isUuid ? program.id : null,
          program_title: program.title,
          bonus_amount: program.bonusAmount,
          claim_date: todayStr,
          status: 'credited',
        })
        .select()
        .single();

      if (error) throw error;

      // Tambahkan bonus langsung ke wallet_balance profil
      const { data: prof } = await supabase
        .from('profiles')
        .select('wallet_balance')
        .eq('id', userId)
        .single();

      const nextBalance = Number(prof?.wallet_balance || 0) + program.bonusAmount;
      await supabase.from('profiles').update({ wallet_balance: nextBalance }).eq('id', userId);

      setClaimedIds((prev) => [...prev, program.id, program.title]);
      if (inserted) {
        setClaims((prev) => [
          {
            id: String(inserted.id),
            programTitle: program.title,
            bonusAmount: program.bonusAmount,
            claimDate: todayStr,
            status: 'credited',
          },
          ...prev,
        ]);
      }

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Bonus Insentif Berhasil Diklaim!',
        message: `Selamat! Bonus Rp ${program.bonusAmount.toLocaleString('id-ID')} dari misi "${program.title}" telah ditambahkan ke saldo dompetmu.`,
        confirmText: 'Mantap!',
        onConfirm: closeModal,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal mengklaim bonus insentif.';
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Klaim Gagal',
        message: msg,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setClaimingId(null);
    }
  };

  const totalPotentialBonus = programs.reduce((acc, p) => acc + p.bonusAmount, 0);
  const earnedTodayBonus = programs
    .filter((p) => claimedIds.includes(p.id) || claimedIds.includes(p.title))
    .reduce((acc, p) => acc + p.bonusAmount, 0);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex items-center justify-center">
        <AnterinLoader message="Memuat program insentif..." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <IncentivesHeroHeader
        todayCompleted={todayCompleted}
        totalPotentialBonus={totalPotentialBonus}
        earnedTodayBonus={earnedTodayBonus}
      />

      <IncentiveMissionsList
        programs={programs}
        todayCompleted={todayCompleted}
        claimedProgramIds={claimedIds}
        claimingId={claimingId}
        onClaim={handleClaim}
      />

      <IncentiveClaimsHistory claims={claims} />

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
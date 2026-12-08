'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import DocumentsStatusHeader from './DocumentsStatusHeader';
import DocumentSlotCard, {
  DocTypeKey,
  DocumentSlotConfig,
  DriverDocumentRecord,
} from './DocumentSlotCard';

const DOCUMENT_SLOTS: DocumentSlotConfig[] = [
  {
    type: 'ktp',
    title: 'Foto e-KTP Asli',
    subtitle: 'Identitas diri sesuai akun mitra ANTERiN',
    numberPlaceholder: '16 digit NIK',
  },
  {
    type: 'sim',
    title: 'Foto SIM C Aktif',
    subtitle: 'Surat Izin Mengemudi kendaraan roda dua',
    hasExpiry: true,
    numberPlaceholder: 'Nomor SIM C',
  },
  {
    type: 'stnk',
    title: 'Foto STNK & Pajak Hidup',
    subtitle: 'Lembar STNK kendaraan yang digunakan',
    hasExpiry: true,
    numberPlaceholder: 'Nomor Polisi / Rangka',
  },
  {
    type: 'vehicle_photo',
    title: 'Foto Kendaraan & Plat Nomor',
    subtitle: 'Tampak depan/samping dengan plat terlihat jelas',
    numberPlaceholder: 'Plat Nomor Kendaraan',
  },
];

async function fetchDocumentsSnapshot() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [driverRes, docsRes] = await Promise.all([
    supabase
      .from('drivers')
      .select('vehicle_plate, license_plate, vehicle_model, vehicle_brand')
      .eq('id', user.id)
      .single(),
    supabase.from('driver_documents').select('*').eq('driver_id', user.id),
  ]);

  const d = (driverRes.data as Record<string, unknown>) || {};
  const plate = String(d.vehicle_plate || d.license_plate || '');
  const model = [d.vehicle_brand, d.vehicle_model].filter(Boolean).join(' ');

  return {
    userId: user.id,
    vehiclePlate: plate,
    vehicleModel: model,
    documents: (docsRes.data as DriverDocumentRecord[]) || [],
  };
}

export default function DriverDocumentsClient() {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [documents, setDocuments] = useState<DriverDocumentRecord[]>([]);
  const [uploadingType, setUploadingType] = useState<DocTypeKey | null>(null);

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
      const snap = await fetchDocumentsSnapshot();
      if (!isMounted) return;
      if (snap) {
        setUserId(snap.userId);
        setVehiclePlate(snap.vehiclePlate);
        setVehicleModel(snap.vehicleModel);
        setDocuments(snap.documents);
      }
      setLoading(false);
    };

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleUploadFile = async (docType: DocTypeKey, file: File) => {
    if (!userId) return;

    if (file.size > 5 * 1024 * 1024) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Ukuran File Terlalu Besar',
        message: 'Maksimal ukuran foto dokumen adalah 5MB. Silakan kompres atau pilih foto lain.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    setUploadingType(docType);

    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const filePath = `${userId}/${docType}-${Date.now()}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from('driver-documents')
        .upload(filePath, file, { upsert: true });

      if (uploadErr) throw uploadErr;

      const {
        data: { publicUrl },
      } = supabase.storage.from('driver-documents').getPublicUrl(filePath);

      const { data: upserted, error: dbErr } = await supabase
        .from('driver_documents')
        .upsert(
          {
            driver_id: userId,
            doc_type: docType,
            file_url: publicUrl,
            status: 'pending',
            admin_note: null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'driver_id,doc_type' }
        )
        .select()
        .single();

      if (dbErr) throw dbErr;

      if (upserted) {
        setDocuments((prev) => {
          const filtered = prev.filter((item) => item.doc_type !== docType);
          return [...filtered, upserted as DriverDocumentRecord];
        });
      }

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Dokumen Berhasil Diunggah',
        message: 'Berkasmu telah masuk antrean verifikasi Admin ANTERiN.',
        confirmText: 'Sip!',
        onConfirm: closeModal,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal mengunggah dokumen.';
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Unggah Gagal',
        message: msg,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setUploadingType(null);
    }
  };

  const verifiedCount = documents.filter((d) => d.status === 'verified').length;
  const uploadedCount = documents.length;

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex items-center justify-center">
        <AnterinLoader message="Memuat kelengkapan dokumen..." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <DocumentsStatusHeader
        verifiedCount={verifiedCount}
        uploadedCount={uploadedCount}
        totalRequired={DOCUMENT_SLOTS.length}
        vehiclePlate={vehiclePlate}
        vehicleModel={vehicleModel}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {DOCUMENT_SLOTS.map((slot) => {
          const matched = documents.find((d) => d.doc_type === slot.type);
          return (
            <DocumentSlotCard
              key={slot.type}
              config={slot}
              record={matched}
              uploading={uploadingType === slot.type}
              onUploadFile={handleUploadFile}
            />
          );
        })}
      </div>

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
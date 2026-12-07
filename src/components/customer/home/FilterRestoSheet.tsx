'use client';

const CULINARY_TYPES = [
  'Semua kuliner',
  'Masakan Sunda & Rumahan',
  'Ayam & bebek',
  'Bakso & soto',
  'Seblak & pedas',
  'Nasi goreng',
  'Aneka nasi',
  'Mie & bakmie',
  'Sate',
  'Martabak',
  'Bubur & sarapan',
  'Gorengan & jajanan',
  'Kopi & es teh',
  'Minuman segar',
  'Roti & kue basah',
  'Seafood & ikan bakar',
  'Cepat saji',
  'Sembako & warung',
];

interface FilterRestoSheetProps {
  open: boolean;
  appName: string;
  draftFilterChips: string[];
  draftCulinaryType: string;
  onClose: () => void;
  onToggleDraftChip: (chipId: string) => void;
  onSelectCulinaryType: (culinary: string) => void;
  onClearAll: () => void;
  onApply: () => void;
}

export default function FilterRestoSheet({
  open,
  appName,
  draftFilterChips,
  draftCulinaryType,
  onClose,
  onToggleDraftChip,
  onSelectCulinaryType,
  onClearAll,
  onApply,
}: FilterRestoSheetProps) {
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-2xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border border-zinc-200 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
      >
        <div className="pt-2.5 sm:pt-4 pb-3 px-5 border-b border-zinc-100 shrink-0">
          <div className="w-9 h-1 rounded-full bg-zinc-300 mx-auto mb-3 sm:hidden" />
          <h3 className="text-base sm:text-lg font-extrabold text-[#1F1F1F]">
            Filter resto
          </h3>
        </div>

        <div className="no-scrollbar px-5 py-4 overflow-y-auto space-y-5 flex-1">
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[#1F1F1F]">Harga</p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'menu_30k', label: 'Menu 30rb' },
                { id: 'under_20k', label: 'Dibawah 20rb' },
              ].map((item) => {
                const active = draftFilterChips.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleDraftChip(item.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[#2ECC71] text-white border-[#2ECC71]'
                        : 'bg-white text-[#1F1F1F] border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[#1F1F1F]">Urutkan</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onToggleDraftChip('nearest')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  draftFilterChips.includes('nearest')
                    ? 'bg-[#2ECC71] text-white border-[#2ECC71]'
                    : 'bg-white text-[#1F1F1F] border-zinc-200 hover:border-zinc-300'
                }`}
              >
                Terdekat
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[#1F1F1F]">Rating resto</p>
            <div className="grid grid-cols-2 rounded-full border border-zinc-200 overflow-hidden">
              <button
                type="button"
                onClick={() => onToggleDraftChip('top_rated')}
                className={`py-2 text-xs font-bold text-center border-r border-zinc-200 transition cursor-pointer ${
                  draftFilterChips.includes('top_rated')
                    ? 'bg-[#2ECC71] text-white'
                    : 'bg-white text-[#1F1F1F] hover:bg-zinc-50'
                }`}
              >
                Bintang 4.0+
              </button>
              <button
                type="button"
                onClick={() => onToggleDraftChip('rating_45')}
                className={`py-2 text-xs font-bold text-center transition cursor-pointer ${
                  draftFilterChips.includes('rating_45')
                    ? 'bg-[#2ECC71] text-white'
                    : 'bg-white text-[#1F1F1F] hover:bg-zinc-50'
                }`}
              >
                Bintang 4.5+
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[#1F1F1F]">Diskonan</p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'under_5k', label: 'Dibawah 5rb' },
                { id: 'promo_food', label: 'Promo makanan' },
                { id: 'anterin_plus', label: `${appName} PLUS` },
              ].map((item) => {
                const active = draftFilterChips.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleDraftChip(item.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[#2ECC71] text-white border-[#2ECC71]'
                        : 'bg-white text-[#1F1F1F] border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[#1F1F1F]">Lainnya</p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'viral', label: 'Viral' },
                { id: 'exclusive', label: `Hanya di ${appName}` },
                { id: 'open_now', label: 'Buka sekarang' },
                { id: 'pickup', label: 'Pickup' },
              ].map((item) => {
                const active = draftFilterChips.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleDraftChip(item.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[#2ECC71] text-white border-[#2ECC71]'
                        : 'bg-white text-[#1F1F1F] border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-extrabold text-[#1F1F1F] pb-1">Jenis kuliner</p>
            <div className="divide-y divide-zinc-100">
              {CULINARY_TYPES.map((culinary) => {
                const isSelected = draftCulinaryType === culinary;
                return (
                  <button
                    key={culinary}
                    type="button"
                    onClick={() => onSelectCulinaryType(culinary)}
                    className="w-full py-3 flex items-center justify-between text-left cursor-pointer hover:bg-zinc-50/70 transition"
                  >
                    <span
                      className={`text-xs ${
                        isSelected ? 'font-extrabold text-[#1F1F1F]' : 'font-medium text-zinc-700'
                      }`}
                    >
                      {culinary}
                    </span>

                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-[#2ECC71]' : 'border-zinc-300'
                      }`}
                    >
                      {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-[#2ECC71]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-zinc-100 grid grid-cols-2 gap-3 bg-white shrink-0">
          <button
            type="button"
            onClick={onClearAll}
            className="py-2.5 rounded-full border border-[#2ECC71] text-[#2ECC71] hover:bg-emerald-50 text-xs sm:text-sm font-extrabold cursor-pointer transition"
          >
            Hapus filter
          </button>
          <button
            type="button"
            onClick={onApply}
            className="py-2.5 rounded-full bg-[#2ECC71] hover:bg-[#27ae60] text-white text-xs sm:text-sm font-extrabold cursor-pointer transition"
          >
            Pasang
          </button>
        </div>
      </div>
    </div>
  );
}
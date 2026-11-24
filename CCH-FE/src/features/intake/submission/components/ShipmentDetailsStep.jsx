import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ChevronDown,
  ClipboardCheck,
  FileText,
  Hash,
  MapPin,
  Truck,
} from 'lucide-react'
import {
  COMPLAINT_TYPE_MASTER,
  SHIPPING_SERVICE_MASTER,
} from '../constants/masters.js'
import { IntakeOfficeCombobox } from './IntakeOfficeCombobox.jsx'

export { COMPLAINT_TYPE_MASTER, SHIPPING_SERVICE_MASTER }

export function ShipmentDetailsStep({ payload, setField, onBack, onNext }) {
  const handleOfficeChange = (field) => (officeCode) => {
    setField(field)({ target: { value: officeCode } })
  }

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 sm:p-8 transition-colors">
      <div className="flex items-start gap-3.5 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800/80">
        <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
          <ClipboardCheck size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Tahap 2: Detail Kiriman & Masalah
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Lengkapi nomor resi, jenis layanan, dan kategori kendala sesuai standar sistem pengaduan resmi CCH Pos Indonesia.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
        {/* Nomor Resi */}
        <div className="sm:col-span-2 space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Hash size={13} className="text-slate-400" />
              Nomor Kiriman / Nomor Resi Pos Indonesia <span className="text-red-500">*</span>
            </span>
            <span className="text-[11px] font-normal text-slate-400">
              Contoh: POS992381273ID atau 11-13 digit nomor resi Anda
            </span>
          </label>
          <input
            type="text"
            maxLength={255}
            value={payload.Nomor_Kiriman}
            onChange={setField('Nomor_Kiriman')}
            placeholder="Masukkan nomor resi pengiriman Anda"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all uppercase"
            required
          />
        </div>

        {/* Layanan Pengiriman (cch_jenis_layanan) */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Truck size={13} className="text-slate-400" />
              Layanan Pengiriman Pos <span className="text-red-500">*</span>
            </span>
            <span className="text-[10px] text-slate-400">
              {SHIPPING_SERVICE_MASTER.length} Layanan CCH
            </span>
          </label>
          <div className="relative">
            <select
              value={payload.Jenis_Kiriman}
              onChange={setField('Jenis_Kiriman')}
              className="w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
              required
            >
              <option value="">-- Pilih Layanan Pengiriman --</option>
              {SHIPPING_SERVICE_MASTER.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Kategori Kendala / Jenis Pengaduan (cch_jenis_pengaduan) */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <FileText size={13} className="text-slate-400" />
              Kategori Kendala / Jenis Pengaduan <span className="text-red-500">*</span>
            </span>
            <span className="text-[10px] text-slate-400">
              {COMPLAINT_TYPE_MASTER.length} Kategori CCH
            </span>
          </label>
          <div className="relative">
            <select
              value={String(payload.Jenis_Pengaduan)}
              onChange={setField('Jenis_Pengaduan')}
              className="w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
              required
            >
              <option value="">-- Pilih Kategori Kendala --</option>
              {COMPLAINT_TYPE_MASTER.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Searchable Kantor Asal Kiriman */}
        <div className="space-y-1.5">
          <IntakeOfficeCombobox
            label="Kantor / Kota Asal Pengiriman"
            value={payload.Kantor_Asal_Kiriman}
            onChange={handleOfficeChange('Kantor_Asal_Kiriman')}
            placeholder="Cari kantor asal pengiriman..."
            required
            showQuickChips={true}
            icon={Building2}
          />
        </div>

        {/* Searchable Kantor Tujuan Kiriman */}
        <div className="space-y-1.5">
          <IntakeOfficeCombobox
            label="Kantor / Kota Tujuan Kiriman"
            value={payload.Kantor_Tujuan_Kiriman}
            onChange={handleOfficeChange('Kantor_Tujuan_Kiriman')}
            placeholder="Cari kantor tujuan investigasi..."
            required
            showQuickChips={true}
            icon={MapPin}
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft size={16} />
          Kembali
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
        >
          Lanjut ke Ringkasan
          <ArrowRight size={16} />
        </button>
      </div>
    </section>
  )
}

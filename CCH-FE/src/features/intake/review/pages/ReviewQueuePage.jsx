import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Inbox,
  Loader2,
  RefreshCw,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  ClipboardList,
} from 'lucide-react'
import { AuthContext } from '../../../auth/auth-context.js'
import { reviewApi } from '../api/reviewApi.js'
import { DraftQueueList, QueuePagination } from '../components/DraftQueueList.jsx'

const PAGE_SIZE = 25

export default function ReviewQueuePage() {
  const { token } = useContext(AuthContext)
  const [drafts, setDrafts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [offset, setOffset] = useState(0)

  function loadDrafts(nextOffset = 0) {
    setLoading(true)
    setError('')
    reviewApi
      .listDrafts(token, { limit: PAGE_SIZE, offset: nextOffset })
      .then((response) => {
        setDrafts(response?.data || [])
        setOffset(nextOffset)
      })
      .catch((loadError) => setError(loadError.message || 'Gagal memuat antrean draft.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    reviewApi
      .listDrafts(token, { limit: PAGE_SIZE, offset: 0 })
      .then((response) => {
        if (!cancelled) setDrafts(response?.data || [])
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message || 'Gagal memuat antrean draft.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [token])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 text-xs font-bold border border-blue-200 dark:border-blue-800/80">
            <ClipboardList size={14} className="text-orange-500" />
            Call Center Intake Review Queue
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Antrean Draft Intake Publik
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
            Daftar pengaduan masuk dari formulir mandiri publik yang menunggu verifikasi profil pelanggan oleh petugas Call Center untuk diterbitkan menjadi tiket resmi Pos Indonesia.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => loadDrafts(0)}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold shadow-2xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Muat Ulang</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-4 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-3">
          <AlertCircle size={18} className="text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center shadow-xs">
          <Loader2 size={32} className="animate-spin text-blue-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Memuat antrean draft intake...
          </p>
          <p className="text-xs text-slate-400 mt-1">Mengambil data dari database cch_chatbot_intake_drafts</p>
        </div>
      ) : drafts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-3">
            <Inbox size={28} />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Tidak Ada Draft Menunggu Review
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">
            Seluruh pengaduan dari halaman publik telah selesai diverifikasi dan diterbitkan menjadi tiket CCH.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              Terdapat {drafts.length} Draft Menunggu Tindak Lanjut CS
            </span>
          </div>
          <DraftQueueList drafts={drafts} />
          <QueuePagination
            offset={offset}
            count={drafts.length}
            loading={loading}
            onPage={loadDrafts}
          />
        </div>
      )}
    </div>
  )
}

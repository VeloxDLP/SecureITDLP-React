import React, { useState, useRef, useEffect } from 'react'
import {
  Globe, Plus, Eye, RotateCcw, Check, AlertTriangle,
  ShieldCheck, Trash2, Search, ChevronDown, X, Loader2,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { alert as showAlert } from '../components/ui/AlertModal'
import { dashboardService } from '../services/dashboardService'
import PolicyStatusTracker from './PolicyStatusTracker/PolicyStatusTracker'

/* ─────────────────────────────────────────────────────────────
   STATUS PILL — UP / DOWN indicator
───────────────────────────────────────────────────────────── */
function StatusPill({ status }) {
  if (!status) return null

  const lower = String(status).toLowerCase()
  const isUp = lower === 'up'
  const isDown = lower === 'down'

  const styles = isUp
    ? 'text-emerald-400 border-emerald-500/40 bg-emerald-500/[0.08]'
    : isDown
      ? 'text-rose-400 border-rose-500/40 bg-rose-500/[0.08]'
      : 'text-slate-400 border-slate-500/40 bg-slate-500/[0.08]'

  return (
    <span
      className={`shrink-0 px-2 py-[1px] rounded-md text-[10px] font-bold uppercase tracking-wide border ${styles}`}
    >
      {status}
    </span>
  )
}

/* ─────────────────────────────────────────────────────────────
   WEBSITES — fallback (used if backend returns nothing / on error)
───────────────────────────────────────────────────────────── */
const FALLBACK_WEBSITES = [
  'www.facebook.com', 'www.youtube.com', 'www.twitter.com',
  'www.instagram.com', 'www.behance.com', 'www.x.com',
  'www.snapchat.com', 'www.pinterest.com', 'www.linkedin.com',
  'www.netflix.com', 'www.amazon.com', 'www.reddit.com',
]

/* ─────────────────────────────────────────────────────────────
   DROPDOWN (single-select, keyboard nav + status pills)
───────────────────────────────────────────────────────────── */
function Dropdown({
  value,
  onChange,
  options,
  placeholder = 'Select…',
  disabled = false,
  searchable = false,
  error = false,
}) {
  const { isDark } = useTheme()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlighted, setHighlighted] = useState(0)
  const containerRef = useRef(null)
  const listRef = useRef(null)

  const normalised = options.map(o =>
    typeof o === 'string'
      ? { value: o, label: o, status: null }
      : { status: null, ...o }
  )

  const filtered = searchable && query
    ? normalised.filter(o => String(o.label).toLowerCase().includes(query.toLowerCase()))
    : normalised

  const selected = normalised.find(o => o.value === value)

  useEffect(() => {
    if (!open) return
    const idx = filtered.findIndex(o => o.value === value)
    setHighlighted(idx >= 0 ? idx : 0)
  }, [open, query])   // eslint-disable-line

  useEffect(() => {
    const handler = e => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
        setQuery('')
      }
    }
    if (open) document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  useEffect(() => {
    if (!open || !listRef.current) return
    const el = listRef.current.querySelector(`[data-index="${highlighted}"]`)
    if (el) el.scrollIntoView({ block: 'nearest' })
  }, [highlighted, open])

  const handleSelect = val => {
    onChange(val)
    setOpen(false)
    setQuery('')
  }

  const handleKeyDown = e => {
    if (disabled) return

    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter')) {
      e.preventDefault()
      setOpen(true)
      return
    }

    if (!open) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setHighlighted(h => Math.min(h + 1, filtered.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setHighlighted(h => Math.max(h - 1, 0))
        break
      case 'Home':
        e.preventDefault()
        setHighlighted(0)
        break
      case 'End':
        e.preventDefault()
        setHighlighted(filtered.length - 1)
        break
      case 'Enter':
        e.preventDefault()
        if (filtered[highlighted]) handleSelect(filtered[highlighted].value)
        break
      case 'Escape':
        e.preventDefault()
        setOpen(false)
        setQuery('')
        break
      case 'Tab':
        setOpen(false)
        setQuery('')
        break
      default:
        break
    }
  }

  const glassSurface = isDark
    ? { background: '#111827', backdropFilter: 'none', WebkitBackdropFilter: 'none' }
    : { background: 'rgba(255, 255, 255, 0.80)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }

  const triggerBorder = error
    ? 'border-rose-500/60'
    : open
      ? 'border-[#7094ff]/60'
      : isDark ? 'border-white/[0.10]' : 'border-slate-300/70'

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(!open)}
        className={`
          w-full min-h-[44px] flex items-center justify-between gap-2
          px-3 py-2.5 rounded-xl text-[13px] text-left
          border transition-all duration-200 outline-none
          disabled:opacity-40 disabled:cursor-not-allowed
          ${triggerBorder}
          ${open ? 'ring-2 ring-[#7094ff]/20' : ''}
          ${isDark ? 'text-slate-200' : 'text-slate-800'}
        `}
        style={glassSurface}
      >
        <span className={`truncate flex-1 ${selected ? '' : isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          {selected ? selected.label : placeholder}
        </span>

        <span className="flex items-center gap-2 flex-shrink-0">
          {selected?.status && <StatusPill status={selected.status} />}
          <ChevronDown
            size={14}
            className={`flex-shrink-0 transition-transform duration-200
                        ${open ? 'rotate-180' : ''}
                        ${isDark ? 'text-slate-500' : 'text-slate-400'}`}
          />
        </span>
      </button>

      {open && (
        <div
          className={`
            absolute top-full left-0 right-0 mt-1.5 z-[9999]
            rounded-xl border overflow-hidden
            shadow-[0_16px_48px_rgba(0,0,0,0.35)]
            animate-slide-up
            ${isDark ? 'border-white/[0.10]' : 'border-slate-200/80'}
          `}
          style={{
            background: isDark ? '#111827' : 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(32px) saturate(180%)',
            WebkitBackdropFilter: 'blur(32px) saturate(180%)',
          }}
        >
          {searchable && (
            <div className={`px-3 py-2 border-b ${isDark ? 'border-white/[0.07]' : 'border-slate-100'}`}>
              <div className="relative flex items-center">
                <Search size={12} className={`absolute left-2.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                <input
                  autoFocus
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search…"
                  className={`w-full pl-7 pr-3 py-1.5 text-[12px] rounded-lg outline-none border transition-all duration-150
                    ${isDark
                      ? 'bg-[#111827] border-white/[0.08] text-[#d0d0d0] placeholder-[#555]'
                      : 'bg-slate-50 border-slate-200 text-slate-700 placeholder-slate-400'}`}
                />
                {query && (
                  <button onClick={() => setQuery('')} className="absolute right-2 text-slate-400 hover:text-slate-200">
                    <X size={11} />
                  </button>
                )}
              </div>
            </div>
          )}

          <div ref={listRef} className="max-h-52 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <p className={`px-4 py-3 text-[12px] text-center ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                No results
              </p>
            ) : (
              filtered.map((o, idx) => {
                const isSelected = o.value === value
                const isHighlighted = idx === highlighted
                return (
                  <button
                    key={o.value}
                    type="button"
                    data-index={idx}
                    onMouseEnter={() => setHighlighted(idx)}
                    onClick={() => handleSelect(o.value)}
                    className={`
                      w-full text-left px-4 py-2.5 text-[13px]
                      flex items-center justify-between gap-2
                      transition-colors duration-100
                      ${isSelected
                        ? 'text-[#7094ff] bg-[#7094ff]/10'
                        : isHighlighted
                          ? isDark
                            ? 'text-[#e0e0e0] bg-white/[0.08]'
                            : 'text-slate-900 bg-slate-100'
                          : isDark
                            ? 'text-[#888] hover:bg-white/[0.06] hover:text-[#e0e0e0]'
                            : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'}
                    `}
                  >
                    <span className="truncate flex-1">{o.label}</span>

                    <span className="flex items-center gap-2 flex-shrink-0">
                      {o.status && <StatusPill status={o.status} />}
                      {isSelected && (
                        <Check size={13} className="text-[#7094ff] flex-shrink-0" />
                      )}
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   MULTI SELECT DROPDOWN — with Select All & Status Counter
───────────────────────────────────────────────────────────── */
function MultiSelectDropdown({
  values = [],
  onChange,
  options = [],
  placeholder = 'Select...',
  disabled = false,
  searchable = false,
  error = false,
  itemName = 'item',
}) {
  const { isDark } = useTheme()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlighted, setHighlighted] = useState(0)
  const containerRef = useRef(null)
  const listRef = useRef(null)

  const normalized = options.map(o =>
    typeof o === 'string' ? { value: o, label: o, status: null } : { status: null, ...o }
  )

  const filtered = searchable && query
    ? normalized.filter(o => String(o.label).toLowerCase().includes(query.toLowerCase()))
    : normalized

  const allSelected =
    filtered.length > 0 && filtered.every(o => values.includes(o.value))

  const upCount = filtered.filter(o => String(o.status).toLowerCase() === 'up').length
  const downCount = filtered.filter(o => String(o.status).toLowerCase() === 'down').length

  useEffect(() => {
    if (open) setHighlighted(0)
  }, [open, query])   // eslint-disable-line

  useEffect(() => {
    const handler = e => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
        setQuery('')
      }
    }
    if (open) document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  useEffect(() => {
    if (!open || !listRef.current) return
    const el = listRef.current.querySelector(`[data-index="${highlighted}"]`)
    if (el) el.scrollIntoView({ block: 'nearest' })
  }, [highlighted, open])

  const toggleValue = val => {
    if (values.includes(val)) {
      onChange(values.filter(v => v !== val))
    } else {
      onChange([...values, val])
    }
  }

  const toggleSelectAll = () => {
    if (allSelected) {
      onChange(values.filter(v => !filtered.some(o => o.value === v)))
    } else {
      const set = new Set([...values, ...filtered.map(o => o.value)])
      onChange(Array.from(set))
    }
  }

  const handleKeyDown = e => {
    if (disabled) return

    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter')) {
      e.preventDefault()
      setOpen(true)
      return
    }
    if (!open) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setHighlighted(h => Math.min(h + 1, filtered.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setHighlighted(h => Math.max(h - 1, 0))
        break
      case 'Home':
        e.preventDefault()
        setHighlighted(0)
        break
      case 'End':
        e.preventDefault()
        setHighlighted(filtered.length - 1)
        break
      case 'Enter':
        e.preventDefault()
        if (filtered[highlighted]) toggleValue(filtered[highlighted].value)
        break
      case 'Escape':
        e.preventDefault()
        setOpen(false)
        setQuery('')
        break
      case 'Tab':
        setOpen(false)
        setQuery('')
        break
      default:
        break
    }
  }

  const displayText =
    values.length > 0
      ? `${values.length} ${itemName}${values.length !== 1 ? 's' : ''} selected`
      : placeholder

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(!open)}
        className={`
          w-full min-h-[44px] px-3 py-2.5 rounded-xl border
          flex items-center justify-between gap-2
          transition-all duration-200
          ${error
            ? 'border-rose-500/60'
            : open
              ? 'border-[#7094ff]/60 ring-2 ring-[#7094ff]/20'
              : isDark
                ? 'border-white/[0.08]'
                : 'border-slate-200'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${isDark
            ? 'bg-[#111827] text-[#d0d0d0]'
            : 'bg-white/80 text-slate-700 backdrop-blur-xl'}
        `}
      >
        <span
          className={`truncate flex-1 text-left text-[13px] ${values.length > 0 ? '' : isDark ? 'text-[#666]' : 'text-slate-400'
            }`}
        >
          {displayText}
        </span>

        <ChevronDown
          size={14}
          className={`flex-shrink-0 transition-transform duration-200
                      ${open ? 'rotate-180' : ''}
                      ${isDark ? 'text-[#666]' : 'text-slate-400'}`}
        />
      </button>

      {open && (
        <div
          className={`
            absolute top-full left-0 right-0 mt-1.5 z-[9999]
            rounded-xl overflow-hidden border
            shadow-[0_16px_48px_rgba(0,0,0,0.35)]
            ${isDark
              ? 'bg-[#111827] border-white/[0.08]'
              : 'bg-white/95 border-slate-200 backdrop-blur-2xl'}
          `}
        >
          {searchable && (
            <div className={`p-2 border-b ${isDark ? 'border-white/[0.06]' : 'border-slate-100'}`}>
              <div className="relative">
                <Search size={12} className={`absolute left-2.5 top-1/2 -translate-y-1/2
                                              ${isDark ? 'text-[#666]' : 'text-slate-400'}`} />
                <input
                  autoFocus
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search..."
                  className={`w-full pl-7 pr-3 py-2 rounded-lg outline-none text-[12px] border
                    ${isDark
                      ? 'bg-[#111827] border-white/[0.07] text-[#d0d0d0] placeholder-[#555]'
                      : 'bg-slate-50 border-slate-200 text-slate-700 placeholder-slate-400'}`}
                />
              </div>
            </div>
          )}

          <div className={`px-3 py-2 border-b flex justify-between items-center ${isDark ? 'border-white/[0.06] bg-[#0a101d]' : 'border-slate-100 bg-slate-50/50'}`}>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleSelectAll();
              }}
              className={`text-[12px] font-medium flex items-center gap-2 transition-colors
                ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
            >
              <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors
                ${allSelected ? 'bg-[#7094ff] border-[#7094ff]' : isDark ? 'border-slate-500' : 'border-slate-300'}`}>
                {allSelected && <Check size={11} className="text-white" />}
              </div>
              {allSelected ? 'Deselect all' : 'Select all'}
            </button>

            {filtered.some(o => o.status) && (
              <span className={`text-[10px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                {upCount} Up / {downCount} Down
              </span>
            )}
          </div>

          <div ref={listRef} className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <p className={`px-4 py-3 text-center text-[12px] ${isDark ? 'text-[#666]' : 'text-slate-400'}`}>
                No results found
              </p>
            ) : (
              filtered.map((o, idx) => {
                const selected = values.includes(o.value)
                const isHighlighted = idx === highlighted
                return (
                  <button
                    key={o.value}
                    type="button"
                    data-index={idx}
                    onMouseEnter={() => setHighlighted(idx)}
                    onClick={() => toggleValue(o.value)}
                    className={`
                      w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left
                      transition-colors duration-150
                      ${selected
                        ? 'bg-[#7094ff]/10 text-[#7094ff]'
                        : isHighlighted
                          ? isDark
                            ? 'bg-white/[0.06] text-[#e0e0e0]'
                            : 'bg-slate-100 text-slate-900'
                          : isDark
                            ? 'text-[#c0c0c0] hover:bg-white/[0.04]'
                            : 'text-slate-700 hover:bg-slate-100/80'}
                    `}
                  >
                    <span className="text-[12px] truncate flex-1">{o.label}</span>
                    <span className="flex items-center gap-2 flex-shrink-0">
                      {o.status && <StatusPill status={o.status} />}
                      {selected && <Check size={13} className="text-[#7094ff]" />}
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   GLASS BUTTON
───────────────────────────────────────────────────────────── */
function GlassButton({
  children, onClick, variant = 'default',
  className = '', disabled = false, type = 'button',
}) {
  const { isDark } = useTheme()

  const variants = {
    default: {
      className: isDark
        ? 'text-slate-300 hover:text-white border-white/[0.10] hover:border-white/[0.20]'
        : 'text-slate-600 hover:text-slate-900 border-slate-300/70 hover:border-slate-400/60',
      style: {
        background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.65)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: isDark
          ? 'inset 0 1px 0 rgba(255,255,255,0.06)'
          : '0 2px 8px   rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.9)',
      },
    },
    primary: {
      className: 'text-white border-[#7094ff]/40 hover:border-[#7094ff]/60',
      style: {
        background: 'rgba(112, 148, 255, 0.85)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: '0 4px 20px rgba(112,148,255,0.35), inset 0 1px 0 rgba(255,255,255,0.18)',
      },
    },
    success: {
      className: 'text-white border-emerald-500/40',
      style: {
        background: 'rgba(16, 185, 129, 0.85)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: '0 4px 20px rgba(16,185,129,0.30), inset 0 1px 0 rgba(255,255,255,0.18)',
      },
    },
    tab_active: {
      className: 'text-white border-[#7094ff]/40',
      style: {
        background: 'rgba(112, 148, 255, 0.82)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: '0 6px 24px rgba(112,148,255,0.35), inset 0 1px 0 rgba(255,255,255,0.20)',
      },
    },
    tab_inactive: {
      className: isDark
        ? 'text-slate-400 hover:text-slate-100 border-transparent hover:border-white/[0.08]'
        : 'text-slate-500 hover:text-slate-800 border-transparent hover:border-slate-300/50',
      style: { background: 'transparent', backdropFilter: 'none' },
    },
    chip_allow: {
      className: isDark
        ? 'text-emerald-400 border-emerald-500/25'
        : 'text-emerald-600 border-emerald-300/60',
      style: {
        background: isDark ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.72)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: isDark ? 'none' : '0 2px 8px rgba(0,0,0,0.06)',
      },
    },
    chip_prevent: {
      className: isDark
        ? 'text-rose-400 border-rose-500/25'
        : 'text-rose-600 border-rose-300/60',
      style: {
        background: isDark ? 'rgba(239,68,68,0.12)' : 'rgba(255,255,255,0.72)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: isDark ? 'none' : '0 2px 8px rgba(0,0,0,0.06)',
      },
    },
  }

  const v = variants[variant] || variants.default

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`
        flex items-center gap-2 rounded-xl border
        text-[13px] font-medium
        transition-all duration-200
        disabled:opacity-40 disabled:cursor-not-allowed
        ${v.className} ${className}
      `}
      style={v.style}
    >
      {children}
    </button>
  )
}

/* ─────────────────────────────────────────────────────────────
   BADGE
───────────────────────────────────────────────────────────── */
function Badge({ mode }) {
  const base = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border'
  if (mode === 'Allow' || mode === 'allow')
    return <span className={`${base} bg-emerald-500/10 text-emerald-500 border-emerald-500/20`}>
      <Check size={10} /> Allow
    </span>
  return <span className={`${base} bg-rose-500/10 text-rose-500 border-rose-500/20`}>
    <AlertTriangle size={10} /> Prevent
  </span>
}

/* ─────────────────────────────────────────────────────────────
   GLASS CARD
───────────────────────────────────────────────────────────── */
function GlassCard({ children, className = '' }) {
  const { isDark } = useTheme()
  return (
    <div
      className={`rounded-2xl border ${className}`}
      style={{
        background: isDark ? '#020617' : 'rgba(255,255,255,0.95)',
        backdropFilter: isDark ? 'none' : 'blur(24px)',
        WebkitBackdropFilter: isDark ? 'none' : 'blur(24px)',
        borderColor: isDark ? 'rgba(255,255,255,0.07)' : '#e2e8f0',
        boxShadow: isDark
          ? '0 4px 24px rgba(0,0,0,0.5)'
          : '0 2px 16px rgba(0,0,0,0.08)',
      }}
    >
      {children}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   ADD WEBSITE
───────────────────────────────────────────────────────────── */
function AddWebsite() {
  const { isDark } = useTheme()
  const [website, setWebsite] = useState('')
  const [websites, setWebsites] = useState([])

  const handleAddWebsite = () => {
    const value = website.trim()
    if (!value) return

    if (websites.some(site => site.toLowerCase() === value.toLowerCase())) {
      showAlert({
        icon: 'warning',
        title: 'Duplicate Website',
        text: 'This website is already added.',
      })
      return
    }

    setWebsites(prev => [...prev, value])
    setWebsite('')
  }

  const handleRemoveWebsite = index => {
    setWebsites(prev => prev.filter((_, i) => i !== index))
  }

  const handleReset = () => {
    setWebsite('')
    setWebsites([])
  }

  const handleSubmit = async () => {
    if (websites.length === 0) {
      showAlert({
        icon: 'warning',
        title: 'No Websites Added',
        text: 'Please add at least one website before submitting.',
      })
      return
    }

    const payload = { website: websites }

    try {
      const response = await dashboardService.saveNewWebsite(payload)
      if (response?.success) {
        showAlert({
          icon: 'success',
          title: 'Success',
          text: response.message || 'Websites saved successfully.',
        })

        setWebsites([])
        setWebsite('')
      } else {
        showAlert({
          icon: 'error',
          title: 'Save Failed',
          text: response?.message || 'Unable to save websites.',
        })
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.data ||
        error.message ||
        'Something went wrong while saving websites.'

      showAlert({
        icon: 'error',
        title: 'Website Already Exists / Error',
        text: errorMessage,
      })

      console.error('Save Website Error:', error)
    }
  }

  return (
    <GlassCard className="p-6 mb-5">
      <div className="max-w-2xl">
        <label className={`block text-[12px] font-medium mb-2
          ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          Website
        </label>

        <div className={`flex items-center gap-2 px-3 rounded-lg border
          ${isDark
            ? 'bg-[#111827] border-white/[0.10]'
            : 'bg-white border-slate-200'}`}>
          <input
            type="text"
            value={website}
            onChange={e => setWebsite(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddWebsite()
              }
            }}
            placeholder="www.test.com"
            className={`flex-1 min-w-0 py-3 text-[13px] outline-none bg-transparent
              ${isDark
                ? 'text-slate-200 placeholder-slate-500'
                : 'text-slate-700 placeholder-slate-400'}`}
          />

          <button
            type="button"
            onClick={handleAddWebsite}
            disabled={!website.trim()}
            className="w-7 h-7 rounded-md flex items-center justify-center
              bg-[#597DFF] text-white hover:bg-[#4569e8]
              disabled:opacity-40 transition-all"
          >
            <Plus size={17} />
          </button>
        </div>

        <div className="flex justify-end mt-2">
          <span className="text-[10px] text-[#597DFF]">
            {websites.length} website(s) added
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {websites.map((site, index) => (
            <div
              key={`${site}-${index}`}
              className={`flex items-center gap-2 px-3 py-1.5
                rounded-full border text-[12px]
                ${isDark
                  ? 'bg-[#1e293b] border-white/[0.08] text-slate-200'
                  : 'bg-[#f0f5ff] border-[#dce6f8] text-slate-700'}`}
            >
              {site}

              <button
                type="button"
                onClick={() => handleRemoveWebsite(index)}
                className="text-slate-400 hover:text-rose-500"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 mt-6">
        <GlassButton
          onClick={handleReset}
          variant="default"
          className="px-4 py-2"
        >
          <RotateCcw size={13} /> Reset
        </GlassButton>

        <GlassButton
          onClick={handleSubmit}
          variant="primary"
          disabled={websites.length === 0}
          className="px-5 py-2 font-semibold"
        >
          <Check size={13} /> Submit
        </GlassButton>
      </div>
    </GlassCard>
  )
}

/* ─────────────────────────────────────────────────────────────
   ADD FORM — Device (multi-select) + Websites (multi-select)
───────────────────────────────────────────────────────────── */
function AddForm({ branches, onAdd }) {
  const { isDark } = useTheme()
  const [form, setForm] = useState({ branch: '', devices: [], websites: [], mode: '' })
  const [submitted, setSubmitted] = useState(false)
  const [success, setSuccess] = useState(false)
  const [fetchedDevices, setFetchedDevices] = useState([])
  const [devicesLoading, setDevicesLoading] = useState(false)

  const [websiteOptions, setWebsiteOptions] = useState([])
  const [websitesLoading, setWebsitesLoading] = useState(false)

  const [trackedEventIds, setTrackedEventIds] = useState([])
  const [busy, setBusy] = useState(false)
  const isTracking = trackedEventIds.length > 0
  const trackerRef = useRef(null)
  const lastPolicyRef = useRef(null)

  useEffect(() => {
    if (isTracking) trackerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [isTracking])

  useEffect(() => {
    let cancelled = false
    const loadWebsites = async () => {
      try {
        setWebsitesLoading(true)
        const res = await dashboardService.getAllWebsites()
        const list = Array.isArray(res?.data) ? res.data : []
        if (!cancelled) {
          setWebsiteOptions(list.length > 0 ? list : FALLBACK_WEBSITES)
        }
      } catch (err) {
        console.error('Error loading websites:', err)
        if (!cancelled) setWebsiteOptions(FALLBACK_WEBSITES)
      } finally {
        if (!cancelled) setWebsitesLoading(false)
      }
    }
    loadWebsites()
    return () => { cancelled = true }
  }, [])

  const set = k => v => setForm(f => ({ ...f, [k]: v }))

  const branchOptions = (branches || []).map(b => {
    if (typeof b === 'string') return { value: b, label: b }
    const value = b?.branchName ?? b?.branch ?? b?.name ?? b?.value ?? ''
    return { value, label: value }
  })

  const deviceOptions = (fetchedDevices || []).map((device, idx) => {
    if (typeof device === 'string' || typeof device === 'number') {
      return { value: String(device), label: String(device), status: null }
    }
    const value =
      device?.deviceName ??
      device?.device ??
      device?.pcName ??
      device?.computerName ??
      device?.hostName ??
      device?.ipAddress ??
      device?.value ??
      `Device ${idx + 1}`
    const status = device?.agentStatus ?? device?.status ?? null
    return { value, label: value, status }
  })

  const websiteNames = (websiteOptions || []).map(site => ({
    value: site,
    label: site,
  }))

  const modeOptions = [
    { value: 'Allow', label: 'Allow' },
    { value: 'Prevent', label: 'Prevent' },
  ]

  const isValid =
    form.branch &&
    form.devices.length > 0 &&
    form.websites.length > 0 &&
    form.mode

  const handleBranchChange = async branch => {
    setForm(f => ({ ...f, branch, devices: [] }))
    setFetchedDevices([])
    if (!branch) return

    try {
      setDevicesLoading(true)
      const DevicesOfBranches = await dashboardService.getDevicesByBranch(branch)
      setFetchedDevices(DevicesOfBranches.data || [])
    } catch (err) {
      console.error('Error loading devices:', err)
      setFetchedDevices([])
    } finally {
      setDevicesLoading(false)
    }
  }

  const handleSubmit = async () => {
    setSubmitted(true)
    if (!isValid || busy || isTracking) return

    const branchName = branchOptions.find(b => b.value === form.branch)?.label

    const payload = {
      branch: branchName || form.branch,
      devices: form.devices,
      websites: form.websites,
      mode: form.mode,
    }

    setBusy(true)
    try {
      const response = await dashboardService.addWebsitePolicy(payload)

      const body = response?.data
      const eventIds = Array.isArray(body)
        ? body
        : Array.isArray(body?.data)
          ? body.data
          : Array.isArray(response)
            ? response
            : []

      if (eventIds.length > 0) {
        lastPolicyRef.current = { ...form, branchName: payload.branch }
        setTrackedEventIds(eventIds)
      } else {
        await showAlert({
          icon: 'error',
          title: 'Policy Failed',
          text: response?.message || 'Error sending policy',
          confirmButtonText: 'Cancel',
        })
      }
    } catch (err) {
      console.error('Error adding website policy:', err)
      await showAlert({
        icon: 'error',
        title: 'Policy Failed',
        text: err?.response?.data?.message || err?.message || 'Error sending policy',
        confirmButtonText: 'Cancel',
      })
    } finally {
      setBusy(false)
    }
  }

  const handleReset = () => {
    setForm({ branch: '', devices: [], websites: [], mode: '' })
    setSubmitted(false)
    setFetchedDevices([])
    setSuccess(false)
  }

  const handleTrackerClose = () => {
    setTrackedEventIds([])
    const policy = lastPolicyRef.current
    lastPolicyRef.current = null
    handleReset()
    if (policy && onAdd) onAdd(policy)
  }

  const labelCls = `block text-[11px] font-semibold uppercase tracking-wider mb-1.5
                    ${isDark ? 'text-slate-500' : 'text-slate-400'}`

  return (
    <>
    <GlassCard className="p-6 mb-5">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">

        {/* Branch */}
        <div>
          <label className={labelCls}>
            Branch Name <span className="text-rose-500 normal-case tracking-normal">*</span>
          </label>
          <Dropdown
            value={form.branch}
            onChange={handleBranchChange}
            options={branchOptions}
            placeholder="Select Branch"
            searchable
            error={submitted && !form.branch}
          />
          {submitted && !form.branch && <p className="text-[10px] text-rose-500 mt-1">Required</p>}
        </div>

        {/* Devices — multi-select */}
        <div>
          <label className={labelCls}>
            Device Name <span className="text-rose-500 normal-case tracking-normal">*</span>
          </label>
          <MultiSelectDropdown
            values={form.devices}
            onChange={set('devices')}
            options={deviceOptions}
            itemName="device"
            placeholder={
              devicesLoading
                ? 'Loading devices...'
                : form.branch
                  ? 'Select Device'
                  : 'Select branch first'
            }
            disabled={!form.branch || devicesLoading}
            searchable
            error={submitted && form.devices.length === 0}
          />
          {submitted && form.devices.length === 0 && <p className="text-[10px] text-rose-500 mt-1">Required</p>}
        </div>

        {/* Websites — from backend */}
        <div>
          <label className={labelCls}>
            Website Names <span className="text-rose-500 normal-case tracking-normal">*</span>
          </label>
          <MultiSelectDropdown
            values={form.websites}
            onChange={set('websites')}
            options={websiteNames}
            itemName="website"
            placeholder={
              websitesLoading
                ? 'Loading websites...'
                : websiteNames.length === 0
                  ? 'No websites available'
                  : 'Select Website Names'
            }
            disabled={websitesLoading}
            searchable
            error={submitted && form.websites.length === 0}
          />
          {submitted && form.websites.length === 0 && (
            <p className="text-[10px] text-rose-500 mt-1">Required</p>
          )}
        </div>

        {/* Mode */}
        <div>
          <label className={labelCls}>
            Mode of Access <span className="text-rose-500 normal-case tracking-normal">*</span>
          </label>
          <Dropdown
            value={form.mode}
            onChange={set('mode')}
            options={modeOptions}
            placeholder="Select Mode"
            error={submitted && !form.mode}
          />
          {submitted && !form.mode && <p className="text-[10px] text-rose-500 mt-1">Required</p>}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <GlassButton
          onClick={handleReset}
          disabled={busy || isTracking}
          variant="default"
          className="px-4 py-2"
        >
          <RotateCcw size={13} /> Reset
        </GlassButton>

        <GlassButton
          onClick={handleSubmit}
          disabled={busy || isTracking}
          variant={success ? 'success' : 'primary'}
          className="px-5 py-2 font-semibold"
        >
          {success
            ? <><Check size={13} /> Saved!</>
            : <><Plus size={13} /> {busy || isTracking ? 'Processing…' : 'Submit'}</>}
        </GlassButton>
      </div>
    </GlassCard>

    {isTracking && (
      <div ref={trackerRef} className="mb-5 scroll-mt-5">
        <PolicyStatusTracker
          title="Website Policy"
          eventIds={trackedEventIds}
          onClose={handleTrackerClose}
        />
      </div>
    )}
    </>
  )
}

/* ─────────────────────────────────────────────────────────────
   POLICY TABLE (UPDATED FOR DYNAMIC DATA)
───────────────────────────────────────────────────────────── */
function PolicyTable({ policies, onDelete }) {
  const { isDark } = useTheme()
  const [search, setSearch] = useState('')
  const [filterMode, setFilterMode] = useState('')

  const filtered = policies.filter(p => {
    const q = search.toLowerCase()
    return (
      (!q || 
        String(p.branch || p.branchName || '').toLowerCase().includes(q) || 
        String(p.device || p.ipAddress || p.hostName || '').toLowerCase().includes(q)
      ) &&
      (!filterMode || p.mode === filterMode || p.modeOfAccess === filterMode)
    )
  })

  const thCls = `text-left text-[11px] font-semibold uppercase tracking-wider px-4 py-3
                 ${isDark ? 'text-slate-500 border-b border-white/[0.06]' : 'text-slate-400 border-b border-slate-100'}`
  const tdCls = `px-4 py-3 text-[12px] ${isDark ? 'text-slate-300' : 'text-slate-700'}`

  const filterOptions = [
    { value: '', label: 'All Modes' },
    { value: 'Allow', label: 'Allow' },
    { value: 'Prevent', label: 'Prevent' },
  ]

  return (
    <GlassCard className="overflow-hidden">
      <div className={`flex items-center justify-between gap-3 px-5 py-4 border-b
                       ${isDark ? 'border-white/[0.06]' : 'border-slate-100'}`}>
        <div className="flex items-center gap-2">
          <ShieldCheck size={15} className="text-[#7094ff]" />
          <span className={`text-[13px] font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
            Website Protection Policies
          </span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold
                           bg-[#7094ff]/15 text-[#7094ff] border border-[#7094ff]/20">
            {filtered.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`relative flex items-center rounded-xl border text-[12px]
                        ${isDark ? 'border-white/[0.08]' : 'border-slate-200/80'}`}
            style={{
              background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.72)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
            }}
          >
            <Search size={12} className={`absolute left-2.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
              className={`bg-transparent pl-7 pr-3 py-1.5 outline-none w-36
                          ${isDark ? 'text-slate-300 placeholder-slate-600' : 'text-slate-700 placeholder-slate-400'}`}
            />
          </div>

          <div className="w-36">
            <Dropdown
              value={filterMode}
              onChange={setFilterMode}
              options={filterOptions}
              placeholder="All Modes"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className={`py-16 text-center text-[13px] ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
          No Website policies found.
        </div>
      ) : (
        <div className="overflow-y-auto" style={{ maxHeight: '290px' }}>
          <table className="w-full">
            <thead className="sticky top-0 z-10" style={{
              background: isDark ? '#020617' : 'rgba(255,255,255,0.98)',
            }}>
              <tr>
                <th className={thCls}>#</th>
                <th className={thCls}>Branch</th>
                <th className={thCls}>IP Address</th>
                <th className={thCls}>Website Name</th>
                <th className={thCls}>Mode</th>
                <th className={`${thCls} text-right`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr key={p.id || p.srNo || i}
                  className={`border-b last:border-b-0 transition-colors duration-150
                                ${isDark ? 'border-white/[0.04] hover:bg-[#2e2e2e]'
                      : 'border-slate-50 hover:bg-slate-50/60'}`}>
                  <td className={`${tdCls} text-[11px] ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>{i + 1}</td>
                  <td className={tdCls}>{p.branchName || p.branch || 'NA'}</td>
                  <td className={tdCls}>{p.ipAddress || p.device || 'NA'}</td>
                  <td className={tdCls}>{p.siteName || p.websites || 'NA'}</td>
                  <td className={tdCls}><Badge mode={p.modeOfAccess || p.mode} /></td>
                  <td className={`${tdCls} text-right`}>
                    <button
                      onClick={() => onDelete(p.id || p.srNo)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center ml-auto
                                 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10
                                 transition-all duration-150"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </GlassCard>
  )
}

/* ─────────────────────────────────────────────────────────────
   TAB BAR
───────────────────────────────────────────────────────────── */
function TabBar({ active, onChange }) {
  const { isDark } = useTheme()

  const tabs = [
    { id: 'addwebsite', label: 'Add Website', icon: Plus },
    { id: 'add', label: 'Website Blacklist', icon: Plus },
    { id: 'view', label: 'View Policies', icon: Eye },
  ]

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-2xl p-1.5 mb-6 border`}
      style={{
        background: isDark ? '#020617' : 'rgba(255,255,255,0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(203,213,225,0.70)',
        boxShadow: isDark
          ? '0 4px 16px rgba(0,0,0,0.40)'
          : '0 4px 16px rgba(148,163,184,0.15)',
      }}
    >
      {tabs.map(t => {
        const Icon = t.icon
        const isActive = active === t.id
        return (
          <GlassButton
            key={t.id}
            onClick={() => onChange(t.id)}
            variant={isActive ? 'tab_active' : 'tab_inactive'}
            className="px-5 py-2.5 font-semibold"
          >
            <Icon size={14} />
            {t.label}
          </GlassButton>
        )
      })}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────────── */
export default function WebsiteProtection() {
  const { isDark } = useTheme()
  const [tab, setTab] = useState('addwebsite')
  const [policies, setPolicies] = useState([])
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(false)

  // Load branches
  useEffect(() => {
    const loadBranches = async () => {
      try {
        const res = await dashboardService.getBranch()
        setBranches(res.data || [])
      } catch (err) {
        console.error('Error loading branches:', err)
        setBranches([])
      }
    }
    loadBranches()
  }, [])

  // Load Policies (Dynamic)
  const fetchPolicies = async () => {
    try {
      setLoading(true)
      const response = await dashboardService.getWebsiteViewPolicies(); 
      
      // Because dashboardService uses `const { data } = await axios.get(...); return data;`
      // `response` here is the entire API wrapper from Spring Boot (e.g. { success: true, data: [...] })
      // So we need to access `response.data` to get the actual array.
      
      let actualArray = [];
      if (Array.isArray(response)) {
        actualArray = response; // If backend returned the array directly
      } else if (response && Array.isArray(response.data)) {
        actualArray = response.data; // If backend returned { success: true, data: [...] }
      }

      setPolicies(actualArray);
    } catch (err) {
      console.error('Error fetching policies:', err)
      setPolicies([])
    } finally {
      setLoading(false)
    }
  }

  // Re-fetch when switching to the "view" tab
  useEffect(() => {
    if (tab === 'view') {
      fetchPolicies()
    }
  }, [tab])

  const handleAdd = () => {
    if (tab === 'view') fetchPolicies()
  }

  const handleDelete = async (id) => {
    setPolicies(prev => prev.filter(p => (p.id || p.srNo) !== id))
  }

  return (
    <div className="w-full">
      <br />

      {/* Page header — now wrapped in a GlassCard "box" */}
      <GlassCard className="px-6 py-4 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{
                background: 'rgba(112,148,255,0.15)',
                border: '1px solid rgba(112,148,255,0.25)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
              }}
            >
              <Globe size={18} className="text-[#7094ff]" />
            </div>
            <div>
              <h2 className={`font-display font-bold text-lg leading-tight
                              ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                Website Protection
              </h2>
              <p className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                Manage website access policies across endpoints
              </p>
            </div>
          </div>

<<<<<<< HEAD
          <div className="hidden sm:flex items-center gap-2">
            <GlassButton variant="chip_allow" className="px-3 py-1.5 text-[11px] font-semibold cursor-default">
              {policies.filter(p => p.mode === 'Allow').length} Allowed
            </GlassButton>
            <GlassButton variant="chip_prevent" className="px-3 py-1.5 text-[11px] font-semibold cursor-default">
              {policies.filter(p => p.mode === 'Prevent').length} Prevented
            </GlassButton>
          </div>
=======
        <div className="hidden sm:flex items-center gap-2">
          <GlassButton variant="chip_allow" className="px-3 py-1.5 text-[11px] font-semibold cursor-default">
            {policies.filter(p => p.mode === 'Allow' || p.modeOfAccess === 'Allow').length} Allowed
          </GlassButton>
          <GlassButton variant="chip_prevent" className="px-3 py-1.5 text-[11px] font-semibold cursor-default">
            {policies.filter(p => p.mode === 'Prevent' || p.modeOfAccess === 'Prevent').length} Prevented
          </GlassButton>
>>>>>>> 1903d2d42114ae12b43ed7652c63e7245560b5eb
        </div>
      </GlassCard>

      <TabBar active={tab} onChange={setTab} />
      {tab === 'addwebsite' && <AddWebsite />}
      {tab === 'add' && <AddForm branches={branches} onAdd={p => { handleAdd(p); setTab('view') }} />}
      {tab === 'view' && (
        loading ? (
          <GlassCard className="flex h-[300px] items-center justify-center">
             <Loader2 className="animate-spin text-[#7094ff]" size={24} />
          </GlassCard>
        ) : (
          <PolicyTable policies={policies} onDelete={handleDelete} />
        )
      )}
    </div>
  )
}
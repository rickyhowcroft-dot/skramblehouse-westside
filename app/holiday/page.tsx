'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'

// ── Brand tokens ───────────────────────────────────────────────────────────────
const BLUE    = '#1D4ED8'
const BLUE_DK = '#1E40AF'
const BLUE_LT = '#EFF6FF'
const BLUE_MID= '#BFDBFE'
const GRAY_1  = '#111827'
const GRAY_3  = '#6B7280'
const GRAY_4  = '#E5E7EB'
const GRAY_5  = '#F9FAFB'
const RED     = '#B91C1C'
const RED_LT  = '#FEF2F2'
const RED_BD  = '#FECACA'
const GREEN   = '#065F46'
const GREEN_LT= '#ECFDF5'
const GREEN_BD= '#6EE7B7'
const GOLD    = '#B45309'
const GOLD_LT = '#FFFBEB'
const GOLD_BD = '#FDE68A'

// ── Package definitions ────────────────────────────────────────────────────────
const TICKER_PACKAGES = [
  { id: '1-day-pass',   label: '1 Day Pass',   price: '$70',  max: 40, emoji: '⛳' },
  { id: '3-day-pass',   label: '3 Day Pass',   price: '$150', max: 30, emoji: '🏌️' },
  { id: '1-month-pass', label: '1 Month Pass', price: '$400', max: 25, emoji: '🎯' },
]

const ALL_PACKAGES: { id: string; label: string; price: string; limited: boolean; max?: number }[] = [
  { id: '1-day-pass',       label: '1 Day Pass',               price: '$70',  limited: true,  max: 40 },
  { id: '3-day-pass',       label: '3 Day Pass',               price: '$150', limited: true,  max: 30 },
  { id: '1-month-pass',     label: '1 Month Pass',             price: '$400', limited: true,  max: 25 },
  { id: '1-lesson-1-day',   label: '1 Lesson + 1 Day Pass',   price: '$120', limited: false },
  { id: '3-lessons-1-day',  label: '3 Lessons + 1 Day Pass',  price: '$300', limited: false },
  { id: '5-lessons-1-day',  label: '5 Lessons + 1 Day Pass',  price: '$500', limited: false },
  { id: 'gift-certificate', label: '$100 Gift Certificate',    price: '$100', limited: false },
]

const LOCATIONS = [
  { id: 'KOP',       label: 'King of Prussia (KOP)' },
  { id: 'Rochester', label: 'Rochester' },
]

type FormState = {
  firstName: string
  lastName: string
  email: string
  phone: string
  location: string
  packageOption: string
  website: string // honeypot
}

const EMPTY_FORM: FormState = {
  firstName: '', lastName: '', email: '', phone: '',
  location: '', packageOption: '', website: '',
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function HolidayPage() {
  const [remaining, setRemaining] = useState<Record<string, number>>({})
  const [form, setForm]           = useState<FormState>(EMPTY_FORM)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')

  useEffect(() => {
    fetch('/api/holiday/count')
      .then(r => r.json())
      .then(d => setRemaining(d.remaining ?? {}))
      .catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!form.location)      return setError('Please select a location.')
    if (!form.packageOption) return setError('Please select a package.')

    setLoading(true)
    try {
      const res  = await fetch('/api/holiday', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName:  form.lastName,
          email:     form.email,
          phone:     form.phone,
          location:  form.location,
          packageOption: form.packageOption,
          website:   form.website,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Something went wrong. Please try again.'); return }
      setSubmitted(true)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main style={{ backgroundColor: '#fff', color: GRAY_1, minHeight: '100vh' }}>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px 16px 0' }}>
        <div style={{ borderRadius: 18, overflow: 'hidden', boxShadow: '0 8px 40px rgba(0,0,0,0.14)' }}>
          <Image
            src="/rochester-hero.jpg"
            alt="Skramblehouse Holiday Packages"
            width={1200}
            height={540}
            priority
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>
      </div>

      {/* ── Availability Ticker ───────────────────────────────────────────── */}
      <AvailabilityTicker remaining={remaining} />

      {/* ── Header copy ───────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '32px 20px 0', textAlign: 'center' }}>
        <h1 style={{
          fontSize: 'clamp(26px, 6vw, 40px)',
          fontWeight: 800,
          letterSpacing: '-0.02em',
          color: GRAY_1,
          margin: '0 0 20px',
          lineHeight: 1.15,
        }}>
          Happy Holidays from your<br />Skramblehouse Family. 🎅🏻
        </h1>

        <div style={{
          backgroundColor: BLUE_LT,
          border: `1.5px solid ${BLUE_MID}`,
          borderRadius: 20,
          padding: '24px 28px',
          textAlign: 'left',
          maxWidth: 600,
          margin: '0 auto 32px',
        }}>
          <p style={{ color: GRAY_1, fontSize: 15, lineHeight: 1.75, margin: '0 0 14px' }}>
            In the spirit of Christmas, we are now offering <strong>Holiday Packages</strong>.
          </p>
          <p style={{ color: GRAY_1, fontSize: 15, lineHeight: 1.75, margin: '0 0 14px' }}>
            This year, skip the socks, candles, and underwear.<br />
            Help your loved ones improve their golf game and give them something they will love.
          </p>
          <p style={{ color: BLUE, fontSize: 16, fontWeight: 800, margin: 0, letterSpacing: '-0.01em' }}>
            Give them the gift of Skramblehouse. 🎁
          </p>
        </div>
      </div>

      {/* ── Package Grid ──────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '0 20px 32px' }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: GRAY_1, margin: '0 0 16px', letterSpacing: '-0.01em' }}>
          Available Packages
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
          {ALL_PACKAGES.map(pkg => {
            const rem = remaining[pkg.id]
            const soldOut = pkg.limited && rem !== undefined && rem === 0
            const isSelected = form.packageOption === pkg.id
            return (
              <div
                key={pkg.id}
                onClick={() => { if (!soldOut) setForm(p => ({ ...p, packageOption: pkg.id })) }}
                style={{
                  border: isSelected
                    ? '2px solid #16A34A'
                    : `1.5px solid ${soldOut ? GRAY_4 : (pkg.limited ? GOLD_BD : GRAY_4)}`,
                  borderRadius: 14,
                  padding: '14px 16px',
                  backgroundColor: isSelected
                    ? '#ECFDF5'
                    : soldOut ? GRAY_5 : (pkg.limited ? GOLD_LT : '#fff'),
                  opacity: soldOut ? 0.5 : 1,
                  cursor: soldOut ? 'not-allowed' : 'pointer',
                  transition: 'border-color 0.15s, background-color 0.15s',
                  position: 'relative',
                }}
              >
                {isSelected && (
                  <div style={{
                    position: 'absolute', top: 8, right: 10,
                    width: 20, height: 20, borderRadius: '50%',
                    backgroundColor: '#16A34A',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, color: '#fff', fontWeight: 800,
                  }}>✓</div>
                )}
                <div style={{ fontSize: 20, fontWeight: 900, color: isSelected ? '#16A34A' : (soldOut ? GRAY_3 : GRAY_1), marginBottom: 2 }}>
                  {pkg.price}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: isSelected ? '#15803D' : (soldOut ? GRAY_3 : GRAY_1), lineHeight: 1.4 }}>
                  {pkg.label}
                </div>
                {pkg.limited && (
                  <div style={{
                    marginTop: 8,
                    fontSize: 11,
                    fontWeight: 700,
                    color: soldOut ? GRAY_3 : (isSelected ? '#16A34A' : GOLD),
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                  }}>
                    {soldOut ? 'Sold Out' : rem !== undefined ? `${rem} left` : `${pkg.max ?? '?'} max`}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Form ──────────────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '0 20px 80px' }}>
        <div style={{
          border: `1.5px solid ${GRAY_4}`,
          borderRadius: 22,
          padding: 'clamp(20px, 5vw, 36px)',
          boxShadow: '0 2px 20px rgba(0,0,0,0.06)',
        }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 6px', color: GRAY_1 }}>
            Order a Holiday Package
          </h2>
          <p style={{ color: GRAY_3, fontSize: 14, margin: '0 0 28px' }}>
            All fields required. We&apos;ll follow up with payment details.
          </p>

          {submitted ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{
                width: 60, height: 60, borderRadius: '50%',
                backgroundColor: GREEN_LT, border: `2px solid ${GREEN_BD}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 18px', fontSize: 26,
              }}>🎁</div>
              <h3 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 10px', color: GRAY_1 }}>
                Order received!
              </h3>
              <p style={{ color: GRAY_3, fontSize: 15, lineHeight: 1.65, maxWidth: 320, margin: '0 auto' }}>
                We&apos;ll be in touch soon with payment info and next steps.
                Happy Holidays! 🎄
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

              {/* Name row */}
              <div className="two-col">
                <Field label="First Name">
                  <input
                    type="text" required maxLength={60} placeholder="Jane"
                    value={form.firstName}
                    onChange={e => setForm(p => ({ ...p, firstName: e.target.value }))}
                  />
                </Field>
                <Field label="Last Name">
                  <input
                    type="text" required maxLength={60} placeholder="Smith"
                    value={form.lastName}
                    onChange={e => setForm(p => ({ ...p, lastName: e.target.value }))}
                  />
                </Field>
              </div>

              {/* Email */}
              <Field label="Email Address">
                <input
                  type="email" required maxLength={254} placeholder="jane@example.com"
                  autoComplete="email" value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                />
              </Field>

              {/* Phone */}
              <Field label="Phone Number">
                <input
                  type="tel" required placeholder="(555) 555-5555"
                  autoComplete="tel" value={form.phone}
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                />
              </Field>

              {/* Location */}
              <Field label="Location">
                <select
                  required
                  value={form.location}
                  onChange={e => setForm(p => ({ ...p, location: e.target.value }))}
                  style={{ color: form.location ? GRAY_1 : '#9CA3AF' }}
                >
                  <option value="" disabled>Select a location…</option>
                  {LOCATIONS.map(l => (
                    <option key={l.id} value={l.id}>{l.label}</option>
                  ))}
                </select>
              </Field>

              {/* Package */}
              <Field label="Package Selection">
                <select
                  required
                  value={form.packageOption}
                  onChange={e => setForm(p => ({ ...p, packageOption: e.target.value }))}
                  style={{ color: form.packageOption ? GRAY_1 : '#9CA3AF' }}
                >
                  <option value="" disabled>Select a package…</option>
                  <optgroup label="Day & Month Passes (Limited Availability)">
                    {ALL_PACKAGES.filter(p => p.limited).map(pkg => {
                      const rem = remaining[pkg.id]
                      const soldOut = rem !== undefined && rem === 0
                      return (
                        <option key={pkg.id} value={pkg.id} disabled={soldOut}>
                          {pkg.label} — {pkg.price}{soldOut ? ' (Sold Out)' : rem !== undefined ? ` (${rem} remaining)` : ''}
                        </option>
                      )
                    })}
                  </optgroup>
                  <optgroup label="Lesson Packages">
                    {ALL_PACKAGES.filter(p => !p.limited && p.id !== 'gift-certificate').map(pkg => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.label} — {pkg.price}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Gift Certificates">
                    <option value="gift-certificate">$100 Gift Certificate</option>
                  </optgroup>
                </select>
              </Field>

              {/* Honeypot */}
              <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
                <input name="website" type="text" tabIndex={-1} autoComplete="off"
                  value={form.website} onChange={e => setForm(p => ({ ...p, website: e.target.value }))} />
              </div>

              {error && (
                <div style={{
                  backgroundColor: RED_LT, border: `1px solid ${RED_BD}`,
                  borderRadius: 12, padding: '13px 16px',
                  color: RED, fontSize: 14, textAlign: 'center', fontWeight: 500,
                }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  backgroundColor: loading ? '#93C5FD' : BLUE,
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: 15,
                  letterSpacing: '0.07em',
                  textTransform: 'uppercase',
                  padding: '17px 24px',
                  borderRadius: 14,
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.15s',
                  marginTop: 4,
                  fontFamily: 'inherit',
                }}
                onMouseEnter={e => { if (!loading) (e.target as HTMLButtonElement).style.backgroundColor = BLUE_DK }}
                onMouseLeave={e => { if (!loading) (e.target as HTMLButtonElement).style.backgroundColor = loading ? '#93C5FD' : BLUE }}
              >
                {loading ? 'Submitting…' : 'Submit Order →'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* ── Global styles ─────────────────────────────────────────────────── */}
      <style>{`
        .two-col { display: flex; flex-direction: column; gap: 14px; }
        @media (min-width: 520px) {
          .two-col { flex-direction: row; }
          .two-col > * { flex: 1; }
        }
        main input, main select {
          display: block;
          width: 100%;
          background-color: ${GRAY_5};
          border: 1.5px solid ${GRAY_4};
          border-radius: 12px;
          padding: 13px 16px;
          font-size: 15px;
          font-family: inherit;
          color: ${GRAY_1};
          outline: none;
          box-sizing: border-box;
          -webkit-appearance: none;
          appearance: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        main input::placeholder { color: #9CA3AF; }
        main input:focus, main select:focus {
          border-color: ${BLUE};
          box-shadow: 0 0 0 3px ${BLUE_LT};
        }
        select option { color: ${GRAY_1}; }
        @keyframes ticker-fade-in {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </main>
  )
}

// ── AvailabilityTicker ─────────────────────────────────────────────────────────
function AvailabilityTicker({ remaining }: { remaining: Record<string, number> }) {
  const [active, setActive] = useState(0)
  const [visible, setVisible] = useState(true)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setVisible(false)
      setTimeout(() => {
        setActive(a => (a + 1) % TICKER_PACKAGES.length)
        setVisible(true)
      }, 300)
    }, 4000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  const pkg = TICKER_PACKAGES[active]
  const rem = remaining[pkg.id]
  const soldOut = rem !== undefined && rem === 0
  const spotsText = soldOut
    ? 'SOLD OUT'
    : rem !== undefined
    ? `${rem} of ${pkg.max} remaining`
    : `${pkg.max} available`

  return (
    <div style={{
      maxWidth: 720,
      margin: '16px auto 0',
      padding: '0 16px',
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #1E3A5F 0%, #1D4ED8 100%)',
        borderRadius: 14,
        padding: '14px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        minHeight: 68,
      }}>
        {/* Live indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%',
            backgroundColor: '#4ADE80',
            boxShadow: '0 0 0 3px rgba(74,222,128,0.25)',
          }} />
          <span style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Live
          </span>
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.2)', flexShrink: 0 }} />

        {/* Rotating content */}
        <div style={{
          flex: 1,
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(4px)',
          transition: 'opacity 0.3s ease, transform 0.3s ease',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 18 }}>{pkg.emoji}</span>
            <span style={{ fontSize: 15, fontWeight: 800, color: '#fff', letterSpacing: '-0.01em' }}>
              {pkg.label}
            </span>
            <span style={{ fontSize: 15, fontWeight: 900, color: '#FDE68A' }}>
              {pkg.price}
            </span>
            <span style={{
              fontSize: 11,
              fontWeight: 700,
              color: soldOut ? '#FCA5A5' : '#4ADE80',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              backgroundColor: soldOut ? 'rgba(239,68,68,0.2)' : 'rgba(74,222,128,0.15)',
              padding: '3px 10px',
              borderRadius: 20,
            }}>
              {spotsText}
            </span>
          </div>
        </div>

        {/* Dots */}
        <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
          {TICKER_PACKAGES.map((_, i) => (
            <button
              key={i}
              onClick={() => { setActive(i); setVisible(true) }}
              style={{
                width: 6, height: 6, borderRadius: '50%',
                backgroundColor: i === active ? '#fff' : 'rgba(255,255,255,0.35)',
                border: 'none', cursor: 'pointer', padding: 0, flexShrink: 0,
                transition: 'background-color 0.2s',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Field ─────────────────────────────────────────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      <label style={{
        fontSize: 11, fontWeight: 700, letterSpacing: '0.08em',
        textTransform: 'uppercase', color: GRAY_3,
      }}>
        {label} <span style={{ color: BLUE }}>*</span>
      </label>
      {children}
    </div>
  )
}

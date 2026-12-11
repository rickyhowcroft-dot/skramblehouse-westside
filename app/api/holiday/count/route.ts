import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// Per-location package limits
const LIMITS: Record<string, Record<string, number>> = {
  Rochester: {
    '1-day-pass':      40,
    '3-day-pass':      30,
    '1-month-pass':    25,
    'foursome-1-day':  40,
  },
  KOP: {
    '1-day-pass':      20,
    '3-day-pass':      20,
    '10-day-pass':     20,
    'foursome-1-day':  40,
  },
}

export async function GET(req: NextRequest) {
  const location = req.nextUrl.searchParams.get('location') ?? ''
  const locationLimits = LIMITS[location] ?? {}

  // Build query filtered by location when provided
  let query = supabaseAdmin.from('holiday_signups').select('package_option')
  if (location) query = query.eq('location', location)

  const { data, error } = await query
  if (error) return NextResponse.json({ counts: {}, limits: locationLimits, remaining: {} })

  const counts: Record<string, number> = {}
  for (const row of data ?? []) {
    counts[row.package_option] = (counts[row.package_option] ?? 0) + 1
  }

  const remaining: Record<string, number> = {}
  for (const [pkg, max] of Object.entries(locationLimits)) {
    remaining[pkg] = Math.max(0, max - (counts[pkg] ?? 0))
  }

  return NextResponse.json({ remaining, limits: locationLimits, counts })
}

import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// Package options with max availability
const LIMITS: Record<string, number> = {
  '1-day-pass':    40,
  '3-day-pass':    30,
  '1-month-pass':  25,
}

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('holiday_signups')
    .select('package_option')

  if (error) return NextResponse.json({ counts: {}, limits: LIMITS })

  const counts: Record<string, number> = {}
  for (const row of data ?? []) {
    counts[row.package_option] = (counts[row.package_option] ?? 0) + 1
  }

  const remaining: Record<string, number> = {}
  for (const [pkg, max] of Object.entries(LIMITS)) {
    remaining[pkg] = Math.max(0, max - (counts[pkg] ?? 0))
  }

  return NextResponse.json({ remaining, limits: LIMITS, counts })
}

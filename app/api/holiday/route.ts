import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { sendHolidaySignupNotification } from '@/lib/email'

export async function POST(req: NextRequest) {
  let body: {
    firstName: string
    lastName: string
    email: string
    phone: string
    location: string
    packageOption: string
    website?: string // honeypot
  }
  try { body = await req.json() }
  catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }

  // Honeypot check
  if (body.website) return NextResponse.json({ ok: true })

  const { firstName, lastName, email, phone, location, packageOption } = body

  if (!firstName || !lastName || !email || !phone || !location || !packageOption) {
    return NextResponse.json({ error: 'All fields are required.' }, { status: 400 })
  }

  const { data, error } = await supabaseAdmin
    .from('holiday_signups')
    .insert({
      first_name:     firstName.trim(),
      last_name:      lastName.trim(),
      email:          email.trim().toLowerCase(),
      phone:          phone.trim(),
      location:       location.trim(),
      package_option: packageOption.trim(),
    })
    .select('id')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Fire-and-forget email notification
  sendHolidaySignupNotification({
    firstName, lastName, email, phone, location, packageOption, signupId: data.id,
  }).catch(err => console.error('[holiday email]', err))

  return NextResponse.json({ ok: true, id: data.id })
}

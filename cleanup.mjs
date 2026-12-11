import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://fnxyorriiytdskxpedir.supabase.co'
const SERVICE_KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZueHlvcnJpaXl0ZHNreHBlZGlyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MTUyNjQ1OCwiZXhwIjoyMDg3MTAyNDU4fQ.gVcTHRTfdM4b287u0QXcfPFfaYEfN_mDfelQbwCMNZo'

const sb = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } })

const TARGETS = {
  Rochester: [
    'Andrew Ritz', 'Brian Horner', 'Dan Whalen', 'DJ Whalen', 'Emily Arnold',
    'matthew magguill', 'Rey Sia', 'Cody Clement', 'Dana Manville'
  ],
  KOP: [
    'Adam Blom', 'Andrew Janusz', 'Brady Mckenzie', 'Daniel Damico', 'Dave Battinier',
    'Dom Mancino', 'Drew Lucot', 'Kevin Leitzel', 'Henry Littelton', 'Hunter Wassink',
    'Jeff Doffelmeyer', 'John King', 'John Murrow', 'Matt Nickerson', 'Matt Rittenhouse',
    'Michael Allen', 'Mike Boyce', 'Mitch Blacher', 'Scott Schaffer', 'Theresa Spencer',
    'Will Gotheardt', 'Caden Shute', 'Charlie Ford', 'Colin Sullivan', 'David Fetzer',
    'Jeff DiGuiseppe', 'Jeff Bruder', 'Patrick Sullibam'
  ],
  Horsham: [
    'Jason Worley', 'Jim Braunsberg', 'Kelli Brock', 'Maurice Roth', 'Melvin Varghese',
    'Michael McGonagle', 'Thad Edwards', 'Steve Hill', 'Jonathan Campo', 'Tom Holmes',
    'Sean Farnsworth', 'Elijah Brookes', 'Ethan Glor', 'Nick Foedisch',
    'Charles Blaszczyk', 'Ryan Shenko'
  ]
}

const { data: all, error } = await sb
  .from('membership_presale_signups')
  .select('id, first_name, last_name, email, location, created_at')
  .order('created_at', { ascending: true })

if (error) { console.error('Query failed:', error.message); process.exit(1) }
console.log(`Total signups in DB: ${all.length}\n`)

const toDelete = []
const notFound = []

for (const [location, names] of Object.entries(TARGETS)) {
  for (const name of names) {
    const [firstName, ...lastParts] = name.trim().split(' ')
    const lastName = lastParts.join(' ')

    const matches = all.filter(r =>
      r.first_name.toLowerCase() === firstName.toLowerCase() &&
      r.last_name.toLowerCase() === lastName.toLowerCase() &&
      r.location.toLowerCase() === location.toLowerCase()
    )

    if (matches.length === 0) {
      notFound.push(`${name} @ ${location}`)
    } else if (matches.length === 1) {
      // Single record — delete it
      toDelete.push({ id: matches[0].id, name: `${matches[0].first_name} ${matches[0].last_name}`, location, email: matches[0].email, note: '1-of-1' })
    } else {
      // Duplicates — delete only the NEWER one(s), keep the oldest
      const sorted = [...matches].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      const keep = sorted[0]
      console.log(`⚠ DUPLICATE: ${name} @ ${location} — keeping oldest ${keep.id} (${keep.email}), deleting ${matches.length - 1} newer`)
      for (let i = 1; i < sorted.length; i++) {
        toDelete.push({ id: sorted[i].id, name: `${sorted[i].first_name} ${sorted[i].last_name}`, location, email: sorted[i].email, note: `dup-del (keep ${keep.id})` })
      }
    }
  }
}

console.log('\n=== RECORDS TO DELETE ===')
for (const r of toDelete) {
  console.log(`  ${r.id}  ${r.name} (${r.email}) @ ${r.location}  [${r.note}]`)
}

console.log(`\nNot found (${notFound.length}):`)
for (const n of notFound) console.log(`  MISS: ${n}`)
console.log(`\nTotal to delete: ${toDelete.length}`)

// ── DRY RUN guard — set DRY=false to actually delete ──────────────────────────
const DRY = process.env.DRY !== 'false'

if (DRY) {
  console.log('\n🔵 DRY RUN — no changes made. Set DRY=false to execute.')
  process.exit(0)
}

console.log('\n⚡ Executing deletes…')
let deleted = 0
let failed  = 0

for (const r of toDelete) {
  const { error: delErr } = await sb
    .from('membership_presale_signups')
    .delete()
    .eq('id', r.id)
  
  if (delErr) {
    console.error(`  ✗ FAILED ${r.id} (${r.name}): ${delErr.message}`)
    failed++
  } else {
    console.log(`  ✓ Deleted ${r.id}  ${r.name} @ ${r.location}`)
    deleted++
  }
}

console.log(`\n✅ Done. Deleted: ${deleted}  Failed: ${failed}`)

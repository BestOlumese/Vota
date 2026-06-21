import { config } from 'dotenv'
config({ path: '.env' })

import { db } from '../src/db'
import { user } from '../src/db/schema'
import { eq } from 'drizzle-orm'
import { auth } from '../src/lib/auth'

async function seedAdmin() {
  const email = 'admin@votaapp.com'
  const password = 'ChangeMe123!'
  const name = 'Samba Gabriel'

  console.log('Seeding admin user...')

  try {
    await auth.api.signUpEmail({
      body: { name, email, password },
    })
  } catch {
    console.log('User may already exist, continuing...')
  }

  await db
    .update(user)
    .set({ role: 'admin', emailVerified: true })
    .where(eq(user.email, email))

  console.log('Admin seeded:', email)
  console.log('Password:', password, '← Change this after first login')
  process.exit(0)
}

seedAdmin().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})

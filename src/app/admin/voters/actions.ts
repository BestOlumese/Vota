'use server'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { user, session as sessionTable } from '@/db/schema'
import { eq } from 'drizzle-orm'

async function requireAdmin() {
  const s = await auth.api.getSession({ headers: await headers() })
  if (!s || s.user.role !== 'admin') return null
  return s
}

export async function toggleBlockUser(userId: string, block: boolean) {
  const session = await requireAdmin()
  if (!session) return { error: 'Unauthorized' }

  await db.update(user).set({ isBlocked: block }).where(eq(user.id, userId))

  if (block) {
    await db.delete(sessionTable).where(eq(sessionTable.userId, userId))
  }

  revalidatePath('/admin/voters')
  return { success: true }
}

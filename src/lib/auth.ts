import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { render } from '@react-email/components'
import { db } from '@/db'
import * as schema from '@/db/schema'
import { mailer } from './mailer'
import { VerificationEmail } from '@/components/emails/verification-email'

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      const html = await render(
        VerificationEmail({ name: user.name, verifyUrl: url })
      )
      await mailer.sendMail({
        from: process.env.SMTP_FROM ?? `Vota <${process.env.SMTP_USER}>`,
        to: user.email,
        subject: 'Verify your Vota account',
        html,
      })
    },
  },

  user: {
    additionalFields: {
      role: {
        type: 'string',
        defaultValue: 'voter',
        input: false,
      },
      isBlocked: {
        type: 'boolean',
        defaultValue: false,
        input: false,
      },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },

  trustedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  ],
})

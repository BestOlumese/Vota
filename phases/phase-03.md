# Phase 03 — Authentication System (Better Auth)
## Vota Voting Platform

> **Prerequisite:** Phase 02 complete. All DB tables exist and `npm run build` passes.
> **References:** `features/auth-onboarding.md`, `concerns/security-auth.md`

---

## Objective

Implement complete authentication using Better Auth v1.6. Admin and voter roles. Email verification required before any voter can cast a vote. Secure session management.

---

## Checklist

- [ ] Better Auth server configured with Drizzle adapter
- [ ] Better Auth client configured
- [ ] Route handler at `/api/auth/[...all]/route.ts`
- [ ] `proxy.ts` protecting admin and voter routes
- [ ] Login page (`/login`)
- [ ] Register page (`/register`)
- [ ] Verify email page (`/verify-email`)
- [ ] Resend email client configured
- [ ] Verification email template created
- [ ] Admin can be seeded via script
- [ ] `useSession()` works on client components
- [ ] `auth.api.getSession()` works in server components

---

## Step 1 — Generate Better Auth Secret

```bash
# Generate a secure secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Add to `.env.local`:
```bash
BETTER_AUTH_SECRET=<paste-64-char-string-here>
BETTER_AUTH_URL=http://localhost:3000
```

---

## Step 2 — Create Resend Client

```typescript
// src/lib/resend.ts
import { Resend } from 'resend'

if (!process.env.RESEND_API_KEY) {
  throw new Error('RESEND_API_KEY environment variable is required')
}

export const resend = new Resend(process.env.RESEND_API_KEY)
```

---

## Step 3 — Create Verification Email Template

```tsx
// src/components/emails/verification-email.tsx
import {
  Body, Container, Head, Heading, Html,
  Link, Preview, Text, Section, Button,
} from '@react-email/components'
import * as React from 'react'

interface Props {
  name: string
  verifyUrl: string
}

export function VerificationEmail({ name, verifyUrl }: Props) {
  return (
    <Html>
      <Head />
      <Preview>Verify your Vota account to start voting</Preview>
      <Body style={{ backgroundColor: '#F8FAFC', fontFamily: 'Inter, sans-serif' }}>
        <Container style={{ maxWidth: '480px', margin: '40px auto', padding: '0 20px' }}>
          <Section style={{ backgroundColor: '#0F2B5B', borderRadius: '12px 12px 0 0', padding: '24px', textAlign: 'center' }}>
            <Heading style={{ color: '#FFFFFF', fontSize: '24px', margin: 0 }}>Vota</Heading>
          </Section>
          <Section style={{ backgroundColor: '#FFFFFF', borderRadius: '0 0 12px 12px', padding: '32px', border: '1px solid #E2E8F0', borderTop: 'none' }}>
            <Heading style={{ fontSize: '20px', color: '#0F172A', fontWeight: 600 }}>
              Verify your email address
            </Heading>
            <Text style={{ color: '#475569', fontSize: '15px', lineHeight: '1.6' }}>
              Hi {name}, please verify your email address to activate your Vota account and start participating in polls.
            </Text>
            <Button
              href={verifyUrl}
              style={{
                backgroundColor: '#2563EB', color: '#FFFFFF',
                padding: '12px 24px', borderRadius: '8px',
                fontSize: '14px', fontWeight: 600, textDecoration: 'none',
                display: 'inline-block', marginTop: '8px',
              }}
            >
              Verify Email Address
            </Button>
            <Text style={{ color: '#94A3B8', fontSize: '12px', marginTop: '24px' }}>
              This link expires in 24 hours. If you did not create a Vota account, ignore this email.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}
```

---

## Step 4 — Create Better Auth Server Instance

```typescript
// src/lib/auth.ts
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '@/db'
import * as schema from '@/db/schema'
import { resend } from './resend'
import { render } from '@react-email/components'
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
      // Do not await — prevents timing attacks
      void resend.emails.send({
        from: 'Vota <noreply@votaapp.com>',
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
        input: false, // not settable by user on register
      },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24,     // refresh if older than 1 day
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 min cookie cache
    },
  },

  trustedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  ],
})
```

---

## Step 5 — Create Better Auth Client

```typescript
// src/lib/auth-client.ts
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
})

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  getSession,
  sendVerificationEmail,
} = authClient
```

---

## Step 6 — Create Better Auth Route Handler

```typescript
// src/app/api/auth/[...all]/route.ts
import { auth } from '@/lib/auth'
import { toNextJsHandler } from 'better-auth/next-js'

export const { GET, POST } = toNextJsHandler(auth)
```

---

## Step 7 — Create proxy.ts (Route Protection)

```typescript
// proxy.ts (project ROOT — not inside src/)
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'

const PUBLIC_PATHS = ['/', '/login', '/register', '/verify-email', '/results']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public paths and API routes
  if (
    PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith('/api/')) ||
    pathname.startsWith('/results/')
  ) {
    return NextResponse.next()
  }

  const session = await auth.api.getSession({
    headers: request.headers,
  })

  // Not logged in → redirect to login
  if (!session) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Email not verified → redirect to verify
  if (!session.user.emailVerified && !pathname.startsWith('/verify-email')) {
    return NextResponse.redirect(new URL('/verify-email', request.url))
  }

  // Admin routes → require admin role
  if (pathname.startsWith('/admin')) {
    if (session.user.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

---

## Step 8 — Create Login Page

```tsx
// src/app/(auth)/login/page.tsx
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signIn } from '@/lib/auth-client'
import { loginSchema } from '@/lib/validations'
import type { z } from 'zod'
import Link from 'next/link'

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true)
    setError(null)

    const { error: authError } = await signIn.email({
      email: data.email,
      password: data.password,
      callbackURL: '/dashboard',
    })

    if (authError) {
      setError(authError.message ?? 'Invalid email or password')
      setIsLoading(false)
      return
    }

    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-h1 text-[#0F2B5B]">Vota</h1>
          <p className="text-small text-[#475569] mt-1">Sign in to your account</p>
        </div>

        {/* Card */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-md p-3">
                <p className="text-small text-[#DC2626]">{error}</p>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-small font-medium text-[#0F172A]">Email</label>
              <input
                {...register('email')}
                type="email"
                placeholder="you@example.com"
                className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-md text-body text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              />
              {errors.email && <p className="text-caption text-[#DC2626]">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-small font-medium text-[#0F172A]">Password</label>
              <input
                {...register('password')}
                type="password"
                placeholder="••••••••"
                className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-md text-body text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              />
              {errors.password && <p className="text-caption text-[#DC2626]">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 bg-[#2563EB] text-white text-sm font-medium rounded-md hover:bg-[#1D4ED8] disabled:opacity-50 disabled:pointer-events-none transition-colors"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-small text-[#475569] text-center mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-[#2563EB] hover:underline font-medium">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
```

---

## Step 9 — Create Register Page

```tsx
// src/app/(auth)/register/page.tsx
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signUp } from '@/lib/auth-client'
import { registerSchema } from '@/lib/validations'
import type { z } from 'zod'
import Link from 'next/link'

type RegisterForm = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true)
    setError(null)

    const { error: authError } = await signUp.email({
      name: data.name,
      email: data.email,
      password: data.password,
    })

    if (authError) {
      setError(authError.message ?? 'Registration failed. Please try again.')
      setIsLoading(false)
      return
    }

    router.push('/verify-email')
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-h1 text-[#0F2B5B]">Vota</h1>
          <p className="text-small text-[#475569] mt-1">Create your voter account</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-md p-3">
                <p className="text-small text-[#DC2626]">{error}</p>
              </div>
            )}
            {/* Name, Email, Password, Confirm Password fields — same pattern as login */}
            {/* ... (same field pattern as login page, add all 4 fields) */}
            <button type="submit" disabled={isLoading} className="w-full h-10 bg-[#2563EB] text-white text-sm font-medium rounded-md hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors">
              {isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p className="text-small text-[#475569] text-center mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-[#2563EB] hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
```

---

## Step 10 — Seed the Admin User

Create a one-time seed script:

```typescript
// scripts/seed-admin.ts
import { auth } from '../src/lib/auth'
import { db } from '../src/db'
import { user } from '../src/db/schema'
import { eq } from 'drizzle-orm'

async function seedAdmin() {
  const email = 'admin@votaapp.com'
  const password = 'ChangeMe123!'
  const name = 'Samba Gabriel'

  // Create user via Better Auth
  await auth.api.signUpEmail({
    body: { name, email, password },
  })

  // Force set role to admin
  await db.update(user).set({ role: 'admin', emailVerified: true }).where(eq(user.email, email))

  console.log('✅ Admin seeded:', email)
  process.exit(0)
}

seedAdmin().catch((err) => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})
```

```bash
npx tsx scripts/seed-admin.ts
```

---

## Verification Tests

1. Register a new voter → should receive verification email
2. Log in before verifying → should redirect to `/verify-email`
3. Verify email → should auto-sign-in and redirect to `/dashboard`
4. Access `/admin/dashboard` as voter → should redirect to `/dashboard`
5. Log in as admin → should access `/admin/dashboard` successfully
6. Log out → session cleared, redirect to `/login`

---

## Next Phase

→ Proceed to `phases/phase-04.md` — Admin Poll Creation Engine

import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { UserCircle2, ShieldCheck } from 'lucide-react'
import { ProfileForm } from '@/components/settings/profile-form'
import { PasswordForm } from '@/components/settings/password-form'

export default async function AdminSettingsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session || (session.user as { role?: string }).role !== 'admin') {
    redirect('/login')
  }

  return (
    <div className="p-6 max-w-xl mx-auto">
      {/* Header */}
      <div className="border-b border-[#E2E8F0] pb-5 mb-6">
        <h1 className="text-h2 text-[#0F172A]">Settings</h1>
        <p className="text-small text-[#475569] mt-1">
          Manage your admin profile and password
        </p>
      </div>

      <div className="space-y-6">
        {/* Profile card */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-[#E2E8F0]">
            <div className="w-8 h-8 rounded-full bg-[#EFF6FF] flex items-center justify-center">
              <UserCircle2 className="w-4 h-4 text-[#2563EB]" />
            </div>
            <div>
              <h2 className="text-body font-semibold text-[#0F172A]">Profile</h2>
              <p className="text-caption text-[#94A3B8]">Update your display name</p>
            </div>
          </div>
          <ProfileForm />
        </div>

        {/* Security card */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-[#E2E8F0]">
            <div className="w-8 h-8 rounded-full bg-[#F0FDF4] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
            </div>
            <div>
              <h2 className="text-body font-semibold text-[#0F172A]">Security</h2>
              <p className="text-caption text-[#94A3B8]">Change your password</p>
            </div>
          </div>
          <PasswordForm />
        </div>
      </div>
    </div>
  )
}

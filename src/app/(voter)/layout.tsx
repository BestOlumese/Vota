import { Navbar } from '@/components/shared/navbar'

export default function VoterLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1">{children}</main>
    </div>
  )
}

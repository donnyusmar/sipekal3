import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import TicketListFull from "@/components/tickets/ticket-list-full"

export default async function TicketsPage() {
  const session = await getServerSession()

  if (!session || (session.user.role !== 'admin' && session.user.role !== 'user')) {
    redirect("/dashboard")
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Daftar Tiket</h2>
      </div>
      <TicketListFull role={session.user.role || "user"} />
    </div>
  )
}

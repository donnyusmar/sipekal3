import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import TicketForm from "@/components/tickets/ticket-form"

export default async function NewTicketPage() {
  const session = await getServerSession()

  if (!session || session.user.role !== 'user') {
    redirect("/dashboard")
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Lapor Kerusakan Baru</h2>
      </div>
      <div className="mx-auto max-w-2xl">
        <TicketForm />
      </div>
    </div>
  )
}

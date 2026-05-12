import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import DashboardStats from "@/components/dashboard/dashboard-stats"
import TicketList from "@/components/dashboard/ticket-list"

export default async function DashboardPage() {
  const session = await getServerSession()

  if (!session) {
    redirect("/login")
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
      </div>
      <DashboardStats role={session.user.role || "user"} />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4 lg:col-span-7">
          <TicketList role={session.user.role || "user"} />
        </div>
      </div>
    </div>
  )
}

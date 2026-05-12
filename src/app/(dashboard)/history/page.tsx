import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import HistoryList from "@/components/history/history-list"

export default async function HistoryPage() {
  const session = await getServerSession()

  if (!session || session.user.role !== 'teknisi') {
    redirect("/dashboard")
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Riwayat Perbaikan</h2>
      </div>
      <HistoryList />
    </div>
  )
}

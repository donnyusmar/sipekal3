import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import MonitoringCharts from "@/components/monitoring/monitoring-charts"

export default async function MonitoringPage() {
  const session = await getServerSession()

  if (!session || session.user.role !== 'admin') {
    redirect("/dashboard")
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Monitoring & Analitik</h2>
      </div>
      <MonitoringCharts />
    </div>
  )
}

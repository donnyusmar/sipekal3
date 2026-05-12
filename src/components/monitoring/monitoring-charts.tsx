"use client"

import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export default function MonitoringCharts() {
  const { data: tickets, isLoading } = useQuery({
    queryKey: ['tickets'],
    queryFn: async () => {
      const res = await fetch('/api/tickets')
      if (!res.ok) throw new Error('Network response was not ok')
      return res.json()
    }
  })

  if (isLoading) return <div>Loading charts...</div>

  const statusCount = {
    menunggu: 0,
    menunggu_verifikasi: 0,
    sedang_diproses: 0,
    selesai: 0,
    ditolak: 0,
  }

  const priorityCount = {
    low: 0,
    normal: 0,
    high: 0,
    urgent: 0,
  }

  tickets?.forEach((t: any) => {
    if (t.status in statusCount) statusCount[t.status as keyof typeof statusCount]++
    if (t.priority in priorityCount) priorityCount[t.priority as keyof typeof priorityCount]++
  })

  const statusData = [
    { name: 'Menunggu', value: statusCount.menunggu },
    { name: 'Verifikasi', value: statusCount.menunggu_verifikasi },
    { name: 'Diproses', value: statusCount.sedang_diproses },
    { name: 'Selesai', value: statusCount.selesai },
    { name: 'Ditolak', value: statusCount.ditolak },
  ]

  const priorityData = [
    { name: 'Rendah', value: priorityCount.low },
    { name: 'Normal', value: priorityCount.normal },
    { name: 'Tinggi', value: priorityCount.high },
    { name: 'Mendesak', value: priorityCount.urgent },
  ]

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Distribusi Status Tiket</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#3b82f6" name="Jumlah Tiket" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Distribusi Prioritas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

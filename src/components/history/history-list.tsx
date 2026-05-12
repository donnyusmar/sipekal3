"use client"

import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const priorityMap: Record<string, { label: string, variant: "default" | "secondary" | "destructive" | "outline" }> = {
  low: { label: "Rendah", variant: "outline" },
  normal: { label: "Normal", variant: "secondary" },
  high: { label: "Tinggi", variant: "default" },
  urgent: { label: "Mendesak", variant: "destructive" },
}

export default function HistoryList() {
  const { data: history, isLoading } = useQuery({
    queryKey: ['history'],
    queryFn: async () => {
      const res = await fetch('/api/tickets')
      if (!res.ok) throw new Error('Network response was not ok')
      const allTasks = await res.json()
      return allTasks.filter((t: any) => t.status === 'selesai')
    }
  })

  if (isLoading) return <div>Loading history...</div>

  if (!history || history.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-10 text-center">
          <p className="text-lg font-medium text-muted-foreground">Belum ada riwayat perbaikan</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Judul</TableHead>
              <TableHead>Pelapor</TableHead>
              <TableHead>Lokasi</TableHead>
              <TableHead>Prioritas</TableHead>
              <TableHead>Tanggal Selesai</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {history.map((task: any) => (
              <TableRow key={task.id}>
                <TableCell className="font-medium">{task.title}</TableCell>
                <TableCell>{task.reporterName}</TableCell>
                <TableCell>{task.location}</TableCell>
                <TableCell>
                  <Badge variant={priorityMap[task.priority]?.variant || "default"}>
                    {priorityMap[task.priority]?.label || task.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  {task.resolvedAt ? format(new Date(task.resolvedAt), 'dd MMM yyyy') : format(new Date(task.updatedAt), 'dd MMM yyyy')}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

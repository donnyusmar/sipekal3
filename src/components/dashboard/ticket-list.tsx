"use client"

import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const statusMap: Record<string, { label: string, variant: "default" | "secondary" | "destructive" | "outline" }> = {
  menunggu: { label: "Menunggu", variant: "outline" },
  menunggu_verifikasi: { label: "Menunggu Verifikasi", variant: "secondary" },
  sedang_diproses: { label: "Diproses", variant: "default" },
  selesai: { label: "Selesai", variant: "default" },
  ditolak: { label: "Ditolak", variant: "destructive" },
}

const priorityMap: Record<string, { label: string, variant: "default" | "secondary" | "destructive" | "outline" }> = {
  low: { label: "Rendah", variant: "outline" },
  normal: { label: "Normal", variant: "secondary" },
  high: { label: "Tinggi", variant: "default" },
  urgent: { label: "Mendesak", variant: "destructive" },
}

export default function TicketList({ role }: { role: string }) {
  const { data: tickets, isLoading } = useQuery({
    queryKey: ['tickets'],
    queryFn: async () => {
      const res = await fetch('/api/tickets')
      if (!res.ok) throw new Error('Network response was not ok')
      return res.json()
    }
  })

  if (isLoading) return <div>Loading tickets...</div>

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daftar Tiket Terbaru</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Judul</TableHead>
              <TableHead>Lokasi</TableHead>
              <TableHead>Prioritas</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tanggal</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets?.slice(0, 10).map((ticket: any) => (
              <TableRow key={ticket.id}>
                <TableCell className="font-medium">{ticket.title}</TableCell>
                <TableCell>{ticket.location}</TableCell>
                <TableCell>
                  <Badge variant={priorityMap[ticket.priority]?.variant || "default"}>
                    {priorityMap[ticket.priority]?.label || ticket.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={statusMap[ticket.status]?.variant || "default"}>
                    {statusMap[ticket.status]?.label || ticket.status}
                  </Badge>
                </TableCell>
                <TableCell>{format(new Date(ticket.createdAt), 'dd MMM yyyy')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

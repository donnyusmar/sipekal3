"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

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

export default function TicketListFull({ role }: { role: string }) {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [selectedTicket, setSelectedTicket] = useState<any>(null)
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false)
  const [selectedTeknisi, setSelectedTeknisi] = useState("")

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['tickets'],
    queryFn: async () => {
      const res = await fetch('/api/tickets')
      if (!res.ok) throw new Error('Network response was not ok')
      return res.json()
    }
  })

  const { data: teknisiList } = useQuery({
    queryKey: ['users', 'teknisi'],
    queryFn: async () => {
      const res = await fetch('/api/users?role=teknisi')
      if (!res.ok) throw new Error('Network response was not ok')
      return res.json()
    },
    enabled: role === 'admin'
  })

  const assignMutation = useMutation({
    mutationFn: async ({ id, assigneeId }: { id: string, assigneeId: string }) => {
      const res = await fetch(`/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'sedang_diproses', assigneeId })
      })
      if (!res.ok) throw new Error('Network response was not ok')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      setIsAssignDialogOpen(false)
      setSelectedTicket(null)
      setSelectedTeknisi("")
      toast({
        title: "Berhasil",
        description: "Teknisi berhasil ditugaskan",
      })
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Gagal menugaskan teknisi",
        variant: "destructive",
      })
    }
  })

  const handleAssign = () => {
    if (!selectedTeknisi) {
      toast({ title: "Error", description: "Pilih teknisi terlebih dahulu", variant: "destructive" })
      return
    }
    assignMutation.mutate({ id: selectedTicket.id, assigneeId: selectedTeknisi })
  }

  if (isLoading) return <div>Loading tickets...</div>

  return (
    <>
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead>Pelapor</TableHead>
                <TableHead>Lokasi</TableHead>
                <TableHead>Prioritas</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tanggal</TableHead>
                {role === 'admin' && <TableHead>Aksi</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets?.map((ticket: any) => (
                <TableRow key={ticket.id}>
                  <TableCell className="font-medium">{ticket.title}</TableCell>
                  <TableCell>{ticket.reporterName}</TableCell>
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
                  {role === 'admin' && (
                    <TableCell>
                      {ticket.status === 'menunggu' || ticket.status === 'menunggu_verifikasi' ? (
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedTicket(ticket)
                            setIsAssignDialogOpen(true)
                          }}
                        >
                          Assign Teknisi
                        </Button>
                      ) : (
                        <span className="text-sm text-muted-foreground">Assigned</span>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Teknisi - {selectedTicket?.title}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Select onValueChange={setSelectedTeknisi} value={selectedTeknisi}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih Teknisi" />
              </SelectTrigger>
              <SelectContent>
                {teknisiList?.map((tek: any) => (
                  <SelectItem key={tek.id} value={tek.id}>{tek.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>Batal</Button>
            <Button onClick={handleAssign} disabled={assignMutation.isPending}>
              Assign & Kirim
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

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
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

const priorityMap: Record<string, { label: string, variant: "default" | "secondary" | "destructive" | "outline" }> = {
  low: { label: "Rendah", variant: "outline" },
  normal: { label: "Normal", variant: "secondary" },
  high: { label: "Tinggi", variant: "default" },
  urgent: { label: "Mendesak", variant: "destructive" },
}

export default function TaskList() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [isFinishDialogOpen, setIsFinishDialogOpen] = useState(false)
  const [notes, setNotes] = useState("")

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const res = await fetch('/api/tickets')
      if (!res.ok) throw new Error('Network response was not ok')
      const allTasks = await res.json()
      return allTasks.filter((t: any) => t.status === 'sedang_diproses')
    }
  })

  const finishMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string, notes: string }) => {
      const res = await fetch(`/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'selesai', notes })
      })
      if (!res.ok) throw new Error('Network response was not ok')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['history'] })
      setIsFinishDialogOpen(false)
      setSelectedTask(null)
      setNotes("")
      toast({
        title: "Berhasil",
        description: "Tugas ditandai selesai",
      })
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Gagal menyelesaikan tugas",
        variant: "destructive",
      })
    }
  })

  const handleFinish = () => {
    finishMutation.mutate({ id: selectedTask.id, notes })
  }

  if (isLoading) return <div>Loading tasks...</div>

  if (!tasks || tasks.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-10 text-center">
          <p className="text-lg font-medium text-muted-foreground">Tidak ada tugas yang sedang diproses</p>
        </CardContent>
      </Card>
    )
  }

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
                <TableHead>Tanggal</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task: any) => (
                <TableRow key={task.id}>
                  <TableCell className="font-medium">{task.title}</TableCell>
                  <TableCell>{task.reporterName}</TableCell>
                  <TableCell>{task.location}</TableCell>
                  <TableCell>
                    <Badge variant={priorityMap[task.priority]?.variant || "default"}>
                      {priorityMap[task.priority]?.label || task.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>{format(new Date(task.createdAt), 'dd MMM yyyy')}</TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedTask(task)
                        setIsFinishDialogOpen(true)
                      }}
                    >
                      Tandai Selesai
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isFinishDialogOpen} onOpenChange={setIsFinishDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Selesaikan Tugas - {selectedTask?.title}</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <Label>Catatan Perbaikan (Opsional)</Label>
              <Textarea
                placeholder="Masukkan catatan perbaikan yang dilakukan..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFinishDialogOpen(false)}>Batal</Button>
            <Button onClick={handleFinish} disabled={finishMutation.isPending}>
              Selesai
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

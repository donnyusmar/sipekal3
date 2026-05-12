"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useToast } from "@/hooks/use-toast"
import { useQueryClient } from "@tanstack/react-query"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"

const ticketSchema = z.object({
  title: z.string().min(5, "Judul terlalu pendek"),
  location: z.string().min(3, "Lokasi harus diisi"),
  priority: z.string().min(1, "Prioritas harus dipilih"),
  description: z.string().min(10, "Deskripsi terlalu pendek"),
})

type FormData = z.infer<typeof ticketSchema>

export default function TicketForm() {
  const router = useRouter()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      priority: "normal"
    }
  })

  async function onSubmit(data: FormData) {
    setIsLoading(true)

    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error('Gagal membuat laporan')
      }

      toast({
        title: "Berhasil",
        description: "Laporan kerusakan berhasil dikirim",
      })

      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      router.push('/dashboard/tickets')
      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal mengirim laporan. Silakan coba lagi.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Judul Kerusakan</Label>
            <Input id="title" {...register("title")} placeholder="Contoh: AC Ruang Rawat Inap Mati" />
            {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Lokasi</Label>
            <Input id="location" {...register("location")} placeholder="Contoh: Ruang Mawar 2" />
            {errors.location && <p className="text-sm text-red-500">{errors.location.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">Prioritas</Label>
            <Select onValueChange={(val) => setValue("priority", val)} defaultValue="normal">
              <SelectTrigger>
                <SelectValue placeholder="Pilih prioritas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Rendah</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="high">Tinggi</SelectItem>
                <SelectItem value="urgent">Mendesak</SelectItem>
              </SelectContent>
            </Select>
            {errors.priority && <p className="text-sm text-red-500">{errors.priority.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Deskripsi Detail</Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Jelaskan detail kerusakan yang terjadi..."
              className="min-h-[100px]"
            />
            {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
          </div>

          <div className="space-y-2">
             <Label htmlFor="photo">Foto Kerusakan (Opsional - Dummy UI)</Label>
             <Input id="photo" type="file" accept="image/*" />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Mengirim..." : "Kirim Laporan"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  Wrench,
  CheckCircle,
  FileText
} from "lucide-react"

const getNavItems = (role: string) => {
  const items = [
    {
      title: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      roles: ["admin", "user", "teknisi"]
    },
    {
      title: "Lapor Kerusakan",
      href: "/dashboard/tickets/new",
      icon: PlusCircle,
      roles: ["user"]
    },
    {
      title: "Daftar Tiket",
      href: "/dashboard/tickets",
      icon: Ticket,
      roles: ["admin", "user"]
    },
    {
      title: "Daftar Tugas",
      href: "/dashboard/tasks",
      icon: Wrench,
      roles: ["teknisi"]
    },
    {
      title: "Riwayat Perbaikan",
      href: "/dashboard/history",
      icon: CheckCircle,
      roles: ["teknisi"]
    },
    {
      title: "Monitoring",
      href: "/dashboard/monitoring",
      icon: FileText,
      roles: ["admin"]
    }
  ]

  return items.filter(item => item.roles.includes(role))
}

export default function Sidebar({ userRole }: { userRole: string }) {
  const pathname = usePathname()
  const navItems = getNavItems(userRole)

  return (
    <aside className="hidden w-64 flex-col border-r bg-blue-900 text-white md:flex">
      <div className="flex h-16 items-center px-6 border-b border-blue-800">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl">
          <Wrench className="h-6 w-6" />
          SIPEKAL
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-4">
        <nav className="grid gap-1 px-4">
          {navItems.map((item, index) => {
            const Icon = item.icon
            return (
              <Link
                key={index}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:bg-blue-800",
                  pathname === item.href ? "bg-blue-800 text-white" : "text-blue-100"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.title}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}

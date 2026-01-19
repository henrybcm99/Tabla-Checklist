"use client"

import { useEffect, useState } from "react"
import { ClipboardCheck } from "lucide-react"
import { ChecklistTable } from "@/components/checklist-table"
import { GlobalProgress } from "@/components/global-progress"
import { ConfirmBar } from "@/components/confirm-bar"
import { Toaster } from "@/components/ui/toaster"

export default function Home() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <main className="min-h-screen bg-background p-6 md:p-10">
        <div className="max-w-7xl mx-auto">
          <div className="h-96 flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">
              Cargando...
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <ClipboardCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Checklist de Documentos
              </h1>
              <p className="text-muted-foreground">
                Gestiona las tareas pendientes de cada documento
              </p>
            </div>
          </div>
        </header>

        {/* Confirm Bar */}
        <ConfirmBar />

        {/* Main Content */}
        <div className="grid lg:grid-cols-[1fr_300px] gap-6">
          {/* Table */}
          <ChecklistTable />

          {/* Sidebar */}
          <div className="space-y-4">
            <GlobalProgress />
            
            {/* Info Card */}
            {/* <div className="p-4 rounded-xl bg-secondary/30 border border-border">
              <h3 className="font-medium text-foreground mb-2">
                Instrucciones
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">1.</span>
                  Expande una fila para ver sus tareas
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">2.</span>
                  Marca las tareas completadas
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">3.</span>
                  Confirma los cambios para guardarlos
                </li>
              </ul>
            </div> */}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground">
          <p>
            El progreso se guarda en localStorage y persiste entre sesiones
          </p>
        </div>
      </div>

      <Toaster />
    </main>
  )
}

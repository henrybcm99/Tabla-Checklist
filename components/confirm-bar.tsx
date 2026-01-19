"use client"

import { useChecklistStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Save, Undo2, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

export function ConfirmBar() {
  const { pendingChanges, confirmChanges, discardChanges, lastUpdated } = useChecklistStore()
  const { toast } = useToast()

  const hasPending = pendingChanges.length > 0

  const handleSave = () => {
    const result = confirmChanges()
    toast({
      title: result.success ? "Guardado" : "Error",
      description: result.message,
      variant: result.success ? "default" : "destructive",
    })
  }

  const handleDiscard = () => {
    discardChanges()
    toast({
      title: "Cambios descartados",
      description: "Se han revertido todos los cambios pendientes",
    })
  }

  return (
    <div
      className={cn(
        "flex items-center justify-between p-4 rounded-xl border transition-all duration-300",
        hasPending
          ? "bg-primary/5 border-primary/30"
          : "bg-card border-border"
      )}
    >
      <div className="flex items-center gap-3">
        {hasPending ? (
          <>
            <div className="p-2 rounded-lg bg-primary/10">
              <AlertCircle className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground">
                {pendingChanges.length} cambio(s) pendiente(s)
              </p>
              <p className="text-sm text-muted-foreground">
                Confirma o descarta los cambios antes de salir
              </p>
            </div>
          </>
        ) : (
          <div>
            <p className="font-medium text-foreground">Todo guardado</p>
            {lastUpdated && (
              <p className="text-sm text-muted-foreground">
                Última actualización: {new Date(lastUpdated).toLocaleString("es-ES")}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleDiscard}
          disabled={!hasPending}
          className="gap-2 bg-transparent"
        >
          <Undo2 className="h-4 w-4" />
          Descartar
        </Button>
        <Button
          size="sm"
          onClick={handleSave}
          disabled={!hasPending}
          className="gap-2"
        >
          <Save className="h-4 w-4" />
          Guardar Cambios
        </Button>
      </div>
    </div>
  )
}

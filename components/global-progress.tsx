"use client"

import { useChecklistStore } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Circle, Clock, FileCheck } from "lucide-react"
import { cn } from "@/lib/utils"

export function GlobalProgress() {
  const { documents, getGlobalProgress, pendingChanges } = useChecklistStore()

  const globalProgress = getGlobalProgress()
  
  const totalTasks = documents.reduce((acc, doc) => acc + doc.checklist.length, 0)
  
  const completedTasks = documents.reduce((acc, doc) => {
    return acc + doc.checklist.filter((item) => {
      const pendingChange = pendingChanges.find(
        (c) => c.documentId === doc.id && c.itemId === item.id
      )
      return pendingChange ? pendingChange.newValue : item.completed
    }).length
  }, 0)

  const pendingTasks = totalTasks - completedTasks

  const documentsCompleted = documents.filter((doc) => {
    const allCompleted = doc.checklist.every((item) => {
      const pendingChange = pendingChanges.find(
        (c) => c.documentId === doc.id && c.itemId === item.id
      )
      return pendingChange ? pendingChange.newValue : item.completed
    })
    return allCompleted && doc.checklist.length > 0
  }).length

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
          <FileCheck className="h-5 w-5 text-primary" />
          Progreso Global
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Circle */}
        <div className="flex items-center justify-center py-4">
          <div className="relative">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-secondary"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${globalProgress * 3.52} 352`}
                strokeLinecap="round"
                className={cn(
                  "transition-all duration-700 ease-out",
                  globalProgress === 100
                    ? "text-emerald-500"
                    : globalProgress >= 50
                      ? "text-primary"
                      : "text-amber-500"
                )}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <span className={cn(
                "text-3xl font-bold",
                globalProgress === 100 ? "text-emerald-500" : "text-foreground"
              )}>
                {globalProgress}%
              </span>
              <span className="text-xs text-muted-foreground">completado</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-secondary/50">
            <div className="flex items-center gap-2 text-emerald-500 mb-1">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-xs font-medium">Completadas</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{completedTasks}</p>
          </div>

          <div className="p-3 rounded-lg bg-secondary/50">
            <div className="flex items-center gap-2 text-amber-500 mb-1">
              <Circle className="h-4 w-4" />
              <span className="text-xs font-medium">Pendientes</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{pendingTasks}</p>
          </div>
        </div>

        {/* Documents completed */}
        <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-primary">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-medium">Documentos listos</span>
            </div>
            <span className="text-lg font-bold text-foreground">
              {documentsCompleted} / {documents.length}
            </span>
          </div>
        </div>

        {pendingChanges.length > 0 && (
          <p className="text-xs text-center text-muted-foreground">
            {pendingChanges.length} cambio(s) sin guardar
          </p>
        )}
      </CardContent>
    </Card>
  )
}

"use client"

import { useState } from "react"
import { ChevronDown, ChevronRight, FileText, Scale, DollarSign, Wrench, Folder } from "lucide-react"
import { useChecklistStore, type DocumentWithChecklist } from "@/lib/store"
import { TableCell, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface ChecklistRowProps {
  document: DocumentWithChecklist
}

const categoryConfig = {
  legal: {
    label: "Legal",
    icon: Scale,
    className: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  financial: {
    label: "Financiero",
    icon: DollarSign,
    className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  },
  technical: {
    label: "Técnico",
    icon: Wrench,
    className: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  },
  administrative: {
    label: "Administrativo",
    icon: Folder,
    className: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  },
}

export function ChecklistRow({ document }: ChecklistRowProps) {
  const [expanded, setExpanded] = useState(false)
  const { toggleChecklistItem, getDocumentProgress, pendingChanges } = useChecklistStore()

  const progress = getDocumentProgress(document.id)
  const category = categoryConfig[document.category]
  const CategoryIcon = category.icon

  const getItemState = (itemId: string, originalCompleted: boolean) => {
    const pendingChange = pendingChanges.find(
      (c) => c.documentId === document.id && c.itemId === itemId
    )
    return pendingChange ? pendingChange.newValue : originalCompleted
  }

  const hasDocPendingChanges = pendingChanges.some((c) => c.documentId === document.id)

  return (
    <>
      <TableRow
        className={cn(
          "group transition-colors",
          expanded && "bg-secondary/30",
          hasDocPendingChanges && "bg-primary/5"
        )}
      >
        <TableCell>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 flex-shrink-0"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
            <div className="p-2 rounded-lg bg-secondary">
              <FileText className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-foreground truncate">{document.title}</p>
              <p className="text-xs text-muted-foreground truncate">
                {document.description}
              </p>
            </div>
          </div>
        </TableCell>

        <TableCell>
          <Badge variant="outline" className={cn("gap-1.5", category.className)}>
            <CategoryIcon className="h-3 w-3" />
            {category.label}
          </Badge>
        </TableCell>

        <TableCell>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {document.checklist.filter((item) => getItemState(item.id, item.completed)).length}
              {" / "}
              {document.checklist.length} completadas
            </span>
            {hasDocPendingChanges && (
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                Cambios pendientes
              </Badge>
            )}
          </div>
        </TableCell>

        <TableCell>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2.5 rounded-full bg-secondary overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500 ease-out",
                  progress === 100
                    ? "bg-emerald-500"
                    : progress >= 50
                      ? "bg-primary"
                      : progress > 0
                        ? "bg-amber-500"
                        : "bg-muted-foreground/30"
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
            <span
              className={cn(
                "text-sm font-medium w-12 text-right",
                progress === 100 ? "text-emerald-500" : "text-muted-foreground"
              )}
            >
              {progress}%
            </span>
          </div>
        </TableCell>
      </TableRow>

      {expanded && (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={4} className="p-0">
            <div className="bg-secondary/20 border-t border-border">
              <div className="p-4 pl-16">
                <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">
                  Lista de tareas
                </p>
                {document.checklist.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">
                    Sin tareas definidas para este documento
                  </p>
                ) : (
                  <div className="grid gap-2">
                    {document.checklist.map((item) => {
                      const isCompleted = getItemState(item.id, item.completed)
                      const isPending = pendingChanges.some(
                        (c) => c.documentId === document.id && c.itemId === item.id
                      )

                      return (
                        <label
                          key={item.id}
                          className={cn(
                            "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all",
                            "hover:bg-secondary/50",
                            isPending && "bg-primary/5 ring-1 ring-primary/20"
                          )}
                        >
                          <Checkbox
                            checked={isCompleted}
                            onCheckedChange={() => toggleChecklistItem(document.id, item.id)}
                            className={cn(
                              "transition-colors",
                              isCompleted && "bg-primary border-primary"
                            )}
                          />
                          <span
                            className={cn(
                              "text-sm transition-all",
                              isCompleted
                                ? "text-muted-foreground line-through"
                                : "text-foreground"
                            )}
                          >
                            {item.label}
                          </span>
                          {isPending && (
                            <span className="text-xs text-primary ml-auto">
                              (pendiente de guardar)
                            </span>
                          )}
                        </label>
                      )
                    })}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-border/50 flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Creado: {new Date(document.createdAt).toLocaleDateString("es-ES")}</span>
                  <span>Actualizado: {new Date(document.updatedAt).toLocaleDateString("es-ES")}</span>
                </div>
              </div>
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  )
}

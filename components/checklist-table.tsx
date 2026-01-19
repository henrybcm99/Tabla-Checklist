"use client"

import { useChecklistStore } from "@/lib/store"
import { ChecklistRow } from "./checklist-row"
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export function ChecklistTable() {
  const { documents } = useChecklistStore()

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary/50 hover:bg-secondary/50">
            <TableHead className="w-[300px] font-semibold text-foreground">
              Documento
            </TableHead>
            <TableHead className="w-[140px] font-semibold text-foreground">
              Categoría
            </TableHead>
            <TableHead className="font-semibold text-foreground">
              Tareas
            </TableHead>
            <TableHead className="w-[200px] font-semibold text-foreground">
              Progreso
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((document) => (
            <ChecklistRow key={document.id} document={document} />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

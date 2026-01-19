"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface ChecklistItem {
  id: string
  label: string
  completed: boolean
}

export interface DocumentWithChecklist {
  id: string
  title: string
  description: string
  category: "legal" | "financial" | "technical" | "administrative"
  checklist: ChecklistItem[]
  createdAt: string
  updatedAt: string
}

interface PendingChange {
  documentId: string
  itemId: string
  newValue: boolean
}

interface ChecklistState {
  documents: DocumentWithChecklist[]
  pendingChanges: PendingChange[]
  lastUpdated: string | null
  
  toggleChecklistItem: (documentId: string, itemId: string) => void
  confirmChanges: () => { success: boolean; message: string }
  discardChanges: () => void
  getDocumentProgress: (documentId: string) => number
  getGlobalProgress: () => number
  hasPendingChanges: () => boolean
  validateDocument: (documentId: string) => { valid: boolean; errors: string[] }
  validateAllDocuments: () => { valid: boolean; errors: string[] }
}

const initialDocuments: DocumentWithChecklist[] = [
  {
    id: "doc-1",
    title: "Contrato de Servicio",
    description: "Contrato marco para servicios de consultoría empresarial",
    category: "legal",
    createdAt: "2024-01-10",
    updatedAt: "2024-01-15",
    checklist: [
      { id: "check-1-1", label: "Revisar cláusulas legales", completed: true },
      { id: "check-1-2", label: "Validar términos de pago", completed: true },
      { id: "check-1-3", label: "Obtener firma del cliente", completed: false },
      { id: "check-1-4", label: "Archivar copia digital", completed: false },
    ],
  },
  {
    id: "doc-2",
    title: "Informe Financiero Q4",
    description: "Reporte trimestral de resultados financieros",
    category: "financial",
    createdAt: "2024-01-05",
    updatedAt: "2024-01-20",
    checklist: [
      { id: "check-2-1", label: "Consolidar datos contables", completed: true },
      { id: "check-2-2", label: "Revisar con auditoría", completed: true },
      { id: "check-2-3", label: "Aprobar por dirección", completed: true },
      { id: "check-2-4", label: "Publicar a stakeholders", completed: false },
      { id: "check-2-5", label: "Enviar a reguladores", completed: false },
    ],
  },
  {
    id: "doc-3",
    title: "Manual Técnico v3.0",
    description: "Documentación técnica del sistema principal",
    category: "technical",
    createdAt: "2024-01-12",
    updatedAt: "2024-01-18",
    checklist: [
      { id: "check-3-1", label: "Actualizar diagramas", completed: true },
      { id: "check-3-2", label: "Revisar código de ejemplos", completed: false },
      { id: "check-3-3", label: "Validar con desarrollo", completed: false },
    ],
  },
  {
    id: "doc-4",
    title: "Política de Seguridad",
    description: "Normativas de seguridad informática corporativa",
    category: "administrative",
    createdAt: "2024-01-08",
    updatedAt: "2024-01-22",
    checklist: [
      { id: "check-4-1", label: "Revisar cumplimiento GDPR", completed: true },
      { id: "check-4-2", label: "Actualizar protocolos", completed: true },
      { id: "check-4-3", label: "Capacitar al personal", completed: true },
      { id: "check-4-4", label: "Implementar controles", completed: true },
      { id: "check-4-5", label: "Auditoría final", completed: true },
    ],
  },
  {
    id: "doc-5",
    title: "Propuesta Comercial",
    description: "Propuesta para nuevo cliente corporativo",
    category: "financial",
    createdAt: "2024-01-15",
    updatedAt: "2024-01-15",
    checklist: [
      { id: "check-5-1", label: "Definir alcance", completed: false },
      { id: "check-5-2", label: "Calcular presupuesto", completed: false },
      { id: "check-5-3", label: "Revisar con ventas", completed: false },
      { id: "check-5-4", label: "Enviar al cliente", completed: false },
    ],
  },
  {
    id: "doc-6",
    title: "Acta de Reunión",
    description: "Acta de la junta directiva mensual",
    category: "administrative",
    createdAt: "2024-01-20",
    updatedAt: "2024-01-20",
    checklist: [
      { id: "check-6-1", label: "Transcribir acuerdos", completed: true },
      { id: "check-6-2", label: "Distribuir a participantes", completed: false },
    ],
  },
]

export const useChecklistStore = create<ChecklistState>()(
  persist(
    (set, get) => ({
      documents: initialDocuments,
      pendingChanges: [],
      lastUpdated: null,

      toggleChecklistItem: (documentId, itemId) => {
        const { documents, pendingChanges } = get()
        
        const doc = documents.find((d) => d.id === documentId)
        if (!doc) return
        
        const item = doc.checklist.find((i) => i.id === itemId)
        if (!item) return
        
        const existingChangeIndex = pendingChanges.findIndex(
          (c) => c.documentId === documentId && c.itemId === itemId
        )
        
        if (existingChangeIndex !== -1) {
          const newPendingChanges = [...pendingChanges]
          newPendingChanges.splice(existingChangeIndex, 1)
          set({ pendingChanges: newPendingChanges })
        } else {
          set({
            pendingChanges: [
              ...pendingChanges,
              { documentId, itemId, newValue: !item.completed },
            ],
          })
        }
      },

      hasPendingChanges: () => {
        return get().pendingChanges.length > 0
      },

      confirmChanges: () => {
        const { documents, pendingChanges, validateAllDocuments } = get()
        
        if (pendingChanges.length === 0) {
          return { success: false, message: "No hay cambios pendientes" }
        }
        
        const newDocuments = documents.map((doc) => {
          const docChanges = pendingChanges.filter((c) => c.documentId === doc.id)
          if (docChanges.length === 0) return doc
          
          return {
            ...doc,
            updatedAt: new Date().toISOString().split("T")[0],
            checklist: doc.checklist.map((item) => {
              const change = docChanges.find((c) => c.itemId === item.id)
              if (change) {
                return { ...item, completed: change.newValue }
              }
              return item
            }),
          }
        })
        
        set({
          documents: newDocuments,
          pendingChanges: [],
          lastUpdated: new Date().toISOString(),
        })
        
        const validation = validateAllDocuments()
        if (!validation.valid) {
          return {
            success: true,
            message: `Cambios guardados. Advertencia: ${validation.errors.join(", ")}`,
          }
        }
        
        return { success: true, message: "Cambios guardados correctamente" }
      },

      discardChanges: () => {
        set({ pendingChanges: [] })
      },

      getDocumentProgress: (documentId) => {
        const { documents, pendingChanges } = get()
        const doc = documents.find((d) => d.id === documentId)
        if (!doc || doc.checklist.length === 0) return 0
        
        let completedCount = 0
        for (const item of doc.checklist) {
          const pendingChange = pendingChanges.find(
            (c) => c.documentId === documentId && c.itemId === item.id
          )
          const isCompleted = pendingChange ? pendingChange.newValue : item.completed
          if (isCompleted) completedCount++
        }
        
        return Math.round((completedCount / doc.checklist.length) * 100)
      },

      getGlobalProgress: () => {
        const { documents, pendingChanges } = get()
        let totalItems = 0
        let completedItems = 0
        
        for (const doc of documents) {
          for (const item of doc.checklist) {
            totalItems++
            const pendingChange = pendingChanges.find(
              (c) => c.documentId === doc.id && c.itemId === item.id
            )
            const isCompleted = pendingChange ? pendingChange.newValue : item.completed
            if (isCompleted) completedItems++
          }
        }
        
        return totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100)
      },

      validateDocument: (documentId) => {
        const { documents } = get()
        const errors: string[] = []
        const doc = documents.find((d) => d.id === documentId)
        
        if (!doc) {
          errors.push("Documento no encontrado")
          return { valid: false, errors }
        }
        
        if (doc.checklist.length === 0) {
          errors.push(`"${doc.title}" debe tener al menos una tarea`)
        }
        
        return { valid: errors.length === 0, errors }
      },

      validateAllDocuments: () => {
        const { documents } = get()
        const errors: string[] = []
        
        for (const doc of documents) {
          if (doc.checklist.length === 0) {
            errors.push(`"${doc.title}" debe tener al menos una tarea`)
          }
        }
        
        return { valid: errors.length === 0, errors }
      },
    }),
    {
      name: "checklist-storage",
      partialize: (state) => ({
        documents: state.documents,
        lastUpdated: state.lastUpdated,
      }),
    }
  )
)

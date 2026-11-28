'use client'

/**
 * One private file on an application (the CV, or the file sent with an offer such as the contract): its name, type
 * and size, and a button that opens it (PDF in a new tab, Word files downloaded).
 *
 * Calls: openPrivateDocument; isPdfDocument; getErrorMessage
 * Used by:
 *   - features/hiring-pipeline/components/applicants/applicant-cv-file.tsx
 *   - features/hiring-pipeline/components/applicants/applicant-panel.tsx
 *   - features/hiring-pipeline/components/my-applications/my-application-panel.tsx
 */

import { FileText } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/shared/lib/utils'
import { isPdfDocument, openPrivateDocument } from '@/shared/lib/open-private-document'
import type { ApplicationFile } from '@/shared/schemas'
import { Button } from '@/shared/ui'

/** "2.4 MB" or "180 KB"; empty when the size is unknown. */
export function formatFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return ''
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

/** `what` names the file in the button and the error: "CV" gives "Open CV" / "Download CV". */
export function PrivateFileCard({ file, what }: { file: ApplicationFile; what: string }) {
  const [opening, setOpening] = useState(false)
  const pdf = isPdfDocument(file)
  async function open() {
    setOpening(true)
    try {
      await openPrivateDocument(file)
    } catch (error) {
      toast.error(getErrorMessage(error, `Could not open the ${what.toLowerCase()}`))
    } finally {
      setOpening(false)
    }
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-background p-3">
      <FileText className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{file.name}</p>
        <p className="text-xs text-muted">{[pdf ? 'PDF' : 'Word document', formatFileSize(file.size)].filter(Boolean).join(' · ')}</p>
      </div>
      <Button type="button" size="sm" variant="secondary" onClick={() => void open()} loading={opening}>
        {pdf ? `Open ${what}` : `Download ${what}`}
      </Button>
    </div>
  )
}

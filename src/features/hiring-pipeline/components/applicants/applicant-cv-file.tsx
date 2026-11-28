'use client'

/**
 * The applicant's CV file on the recruiter's applicant panel: its name and size, and a button that opens it (PDF in
 * a new tab, Word files downloaded). Shows a short note when the candidate attached no file.
 *
 * Calls: openPrivateDocument; isPdfDocument; getErrorMessage
 * Used by:
 *   - features/hiring-pipeline/components/applicants/applicant-panel.tsx
 */

import { FileText } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/shared/lib/utils'
import { isPdfDocument, openPrivateDocument } from '@/shared/lib/open-private-document'
import type { ApplicationDetail } from '@/shared/schemas'
import { Button } from '@/shared/ui'

/** "2.4 MB" or "180 KB"; empty when the size is unknown. */
export function formatFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return ''
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function ApplicantCvFile({ file, firstName }: { file: ApplicationDetail['cvFile']; firstName: string }) {
  const [opening, setOpening] = useState(false)
  if (!file) {
    return <p className="mt-2 text-sm text-muted">{firstName} did not attach a CV file.</p>
  }
  const size = formatFileSize(file.size)
  async function open() {
    if (!file) return
    setOpening(true)
    try {
      await openPrivateDocument(file)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not open the CV file'))
    } finally {
      setOpening(false)
    }
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-background p-3">
      <FileText className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{file.name}</p>
        <p className="text-xs text-muted">{[isPdfDocument(file) ? 'PDF' : 'Word document', size].filter(Boolean).join(' · ')}</p>
      </div>
      <Button type="button" size="sm" variant="secondary" onClick={() => void open()} loading={opening}>
        {isPdfDocument(file) ? 'Open CV' : 'Download CV'}
      </Button>
    </div>
  )
}

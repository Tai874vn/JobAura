'use client'

/**
 * Part of the hiring pipeline and hiring posts features. Shows a confirmation dialog with an optional note box (and,
 * for an offer, an optional file) before actions like rejecting, sending an offer, withdrawing, or cancelling an interview.
 *
 * Calls: useDialogFocus; DialogPortal
 * Used by:
 *   - features/hiring-pipeline/components/applicants/applicant-panel.tsx
 *   - features/hiring-pipeline/components/interview-card.tsx
 *   - features/hiring-pipeline/components/my-applications/my-application-panel.tsx
 *   - features/hiring/components/my-posts/my-hiring-posts-page.tsx
 */

import { X } from 'lucide-react'
import { useId, useState } from 'react'
import { Button, DialogPortal, Textarea, useDialogFocus } from '@/shared/ui'

/** The files the backend takes with an offer (PDF or DOCX, up to 10 MB). */
const fileAccept = '.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const fileMaxBytes = 10 * 1024 * 1024

/** Why a picked file cannot be sent, or null when it can. */
export function offerFileProblem(file: Pick<File, 'name' | 'size'>): string | null {
  const name = file.name.toLowerCase()
  if (!name.endsWith('.pdf') && !name.endsWith('.docx')) return 'Choose a PDF or DOCX file.'
  if (file.size > fileMaxBytes) return 'The file must be 10 MB or smaller.'
  return null
}

type Props = {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  /** When given, the dialog shows an optional note box with this label. */
  noteLabel?: string
  /** When given, the dialog also takes one optional file (PDF or DOCX, up to 10 MB) with this label. */
  fileLabel?: string
  /** `danger` for steps that end something (reject, decline, withdraw). */
  tone?: 'primary' | 'danger'
  pending?: boolean
  /** A sentence from the server when the step failed; the dialog stays open and shows it. */
  error?: string | null
  onConfirm: (note?: string, file?: File) => void
  onCancel: () => void
}

/**
 * One dialog for the steps that need a second look: reject, send or withdraw an offer, decline, withdraw an
 * application, cancel an interview. The note is optional and is sent only when something was typed.
 */
export function ConfirmActionDialog(props: Props) {
  // Mounted only while open, so the note starts empty each time.
  if (!props.open) return null
  return <ConfirmActionBody {...props} />
}

function ConfirmActionBody({
  title,
  description,
  confirmLabel,
  noteLabel,
  fileLabel,
  tone = 'primary',
  pending = false,
  error,
  onConfirm,
  onCancel,
}: Props) {
  const titleId = useId()
  const [note, setNote] = useState('')
  const [file, setFile] = useState<File | undefined>()
  const [fileError, setFileError] = useState<string | null>(null)

  const dialogRef = useDialogFocus(onCancel, !pending)

  return (
    <DialogPortal>
    <div
      className="motion-overlay fixed inset-0 z-80 flex items-center justify-center bg-black/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !pending) onCancel()
      }}
    >
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} className="motion-panel relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-lg border border-border bg-surface p-5 shadow-overlay">
        <Button className="absolute right-2 top-2" type="button" variant="ghost" size="icon" onClick={onCancel} disabled={pending} aria-label="Close">
          <X className="h-5 w-5" />
        </Button>
        <h2 id={titleId} className="pr-10 font-display text-lg font-medium">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
        {noteLabel ? (
          <label className="mt-4 block text-sm font-medium">
            {noteLabel} <span className="font-normal text-muted">(optional)</span>
            <Textarea className="mt-1 min-h-20 font-normal" maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} />
          </label>
        ) : null}
        {fileLabel ? (
          <label className="mt-4 block text-sm font-medium">
            {fileLabel} <span className="font-normal text-muted">(optional, PDF or DOCX, up to 10 MB)</span>
            <input
              type="file"
              accept={fileAccept}
              className="mt-1 block w-full text-sm font-normal file:mr-3 file:rounded-md file:border file:border-border file:bg-surface-muted file:px-3 file:py-1.5 file:text-sm"
              onChange={(event) => {
                const picked = event.target.files?.[0]
                const problem = picked ? offerFileProblem(picked) : null
                setFileError(problem)
                setFile(picked && !problem ? picked : undefined)
              }}
            />
          </label>
        ) : null}
        {fileError ? <p role="alert" className="mt-2 text-sm text-danger">{fileError}</p> : null}
        {error ? <p role="alert" className="mt-4 break-words text-sm text-danger">{error}</p> : null}
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button data-dialog-cancel type="button" variant="secondary" onClick={onCancel} disabled={pending}>Cancel</Button>
          <Button type="button" variant={tone === 'danger' ? 'danger' : 'primary'} loading={pending} disabled={Boolean(fileError)} onClick={() => onConfirm(note.trim() || undefined, file)}>
            {confirmLabel}
          </Button>
        </div>
      </section>
    </div>
    </DialogPortal>
  )
}

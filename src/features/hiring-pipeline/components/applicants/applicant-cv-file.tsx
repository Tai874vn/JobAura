'use client'

/**
 * The applicant's CV file on the recruiter's applicant panel, or a short note when the candidate attached no file.
 *
 * Calls: PrivateFileCard
 * Used by:
 *   - features/hiring-pipeline/components/applicants/applicant-panel.tsx
 */

import type { ApplicationDetail } from '@/shared/schemas'
import { PrivateFileCard } from '../private-file-card'

export { formatFileSize } from '../private-file-card'

export function ApplicantCvFile({ file, firstName }: { file: ApplicationDetail['cvFile']; firstName: string }) {
  if (!file) {
    return <p className="mt-2 text-sm text-muted">{firstName} did not attach a CV file.</p>
  }
  return <PrivateFileCard file={file} what="CV" />
}

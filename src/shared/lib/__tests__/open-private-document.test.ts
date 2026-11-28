import { describe, expect, it } from 'vitest'
import { formatFileSize } from '@/features/hiring-pipeline/components/applicants/applicant-cv-file'
import { applicationDetailSchema } from '@/shared/schemas'
import { isPdfDocument } from '../open-private-document'

describe('applicant CV file (2026-11-29)', () => {
  it('opens PDFs in the browser and downloads other files', () => {
    expect(isPdfDocument({ name: 'cv.pdf', mimeType: null })).toBe(true)
    expect(isPdfDocument({ name: 'cv', mimeType: 'application/pdf' })).toBe(true)
    expect(isPdfDocument({ name: 'cv.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })).toBe(false)
  })

  it('shows the size in KB or MB, and nothing when unknown', () => {
    expect(formatFileSize(81234)).toBe('79 KB')
    expect(formatFileSize(2.5 * 1024 * 1024)).toBe('2.5 MB')
    expect(formatFileSize(null)).toBe('')
  })

  it('keeps the CV file of an application, and accepts applications without one', () => {
    const base = { id: 1, hiringPostId: 2, applicantId: 3, status: 'APPLIED' }
    const withFile = applicationDetailSchema.parse({ ...base, cvFile: { url: '/api/files/documents/resumes/a.pdf', name: 'a.pdf', size: 10 } })
    expect(withFile.cvFile?.url).toBe('/api/files/documents/resumes/a.pdf')
    expect(applicationDetailSchema.parse(base).cvFile).toBeUndefined()
    expect(applicationDetailSchema.parse({ ...base, cvFile: null }).cvFile).toBeNull()
  })
})

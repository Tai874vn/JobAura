/**
 * Opens a private document (such as a CV) that the backend only serves to allowed viewers. The file is fetched
 * through the API client, so the session cookie is sent and an expired access token is refreshed once; then a PDF
 * opens in a new tab and other files (Word) are downloaded.
 *
 * Calls: apiClient; GET /api/files/documents/...
 * Used by:
 *   - features/hiring-pipeline/components/applicants/applicant-cv-file.tsx
 */

import { apiClient } from '@/shared/api/client'

export type PrivateDocument = {
  /** Authenticated download path from the backend, for example /api/files/documents/resumes/<uuid>.pdf */
  url: string
  name: string
  mimeType?: string | null
}

/** True for PDF files, which the browser can show; other types are downloaded. */
export function isPdfDocument(file: Pick<PrivateDocument, 'name' | 'mimeType'>): boolean {
  return (file.mimeType ?? '').toLowerCase().includes('pdf') || file.name.toLowerCase().endsWith('.pdf')
}

/**
 * Fetch the file and show it. The new tab is opened before the download starts, inside the click, so pop-up
 * blockers allow it; it is closed again if the download fails.
 */
export async function openPrivateDocument(file: PrivateDocument): Promise<void> {
  const pdf = isPdfDocument(file)
  const tab = pdf ? window.open('', '_blank') : null
  try {
    const response = await apiClient.get<Blob>(file.url, { responseType: 'blob' })
    const blob = new Blob([response.data], { type: pdf ? 'application/pdf' : file.mimeType || 'application/octet-stream' })
    const href = URL.createObjectURL(blob)
    if (tab) {
      tab.location.href = href
    } else {
      const link = document.createElement('a')
      link.href = href
      link.download = file.name
      document.body.appendChild(link)
      link.click()
      link.remove()
    }
    // Give the tab or the download time to read the file before the memory is freed.
    window.setTimeout(() => URL.revokeObjectURL(href), 60_000)
  } catch (error) {
    tab?.close()
    throw error
  }
}

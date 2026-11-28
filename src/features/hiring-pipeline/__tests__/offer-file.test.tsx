/**
 * An offer can carry a file, for example the contract (2026-11-29): the call, the file check, the dialog field,
 * and the file shown to the candidate.
 */
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient, uploadClient } from '@/shared/api/client'
import { applicationDetailSchema } from '@/shared/schemas'
import { pipelineApi } from '../api'
import { ConfirmActionDialog, offerFileProblem } from '../components/confirm-action-dialog'
import { OfferCard } from '../components/my-applications/my-application-panel'

// DialogPortal returns null during SSR; inline its children for static markup.
vi.mock('@/shared/ui/dialog-portal', () => ({
  DialogPortal: ({ children }: { children: ReactNode }) => children,
  useDialogFocus: () => () => undefined,
}))
vi.mock('@/shared/api/client', () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
  uploadClient: { post: vi.fn() },
}))

const detail = {
  id: 7, hiringPostId: 3, applicantId: 9, status: 'OFFERED', createdAt: '2026-11-20T01:00:00.000Z',
  offerFile: { url: '/api/files/documents/offers/a.pdf', name: 'Contract.pdf', mimeType: 'application/pdf', size: 2048 },
}

describe('offer with a file', () => {
  beforeEach(() => {
    vi.mocked(apiClient.post).mockReset().mockResolvedValue({ data: { content: detail } })
    vi.mocked(uploadClient.post).mockReset().mockResolvedValue({ data: { content: detail } })
  })

  it('sends JSON without a file, and multipart (note + file) with one', async () => {
    await pipelineApi.offer(7, 'Start Monday')
    expect(apiClient.post).toHaveBeenCalledWith('/api/applications/7/offer', { note: 'Start Monday' })
    expect(uploadClient.post).not.toHaveBeenCalled()

    const file = new File(['%PDF'], 'Contract.pdf', { type: 'application/pdf' })
    const result = await pipelineApi.offer(7, 'Start Monday', file)
    const [path, form] = vi.mocked(uploadClient.post).mock.calls[0] as [string, FormData]
    expect(path).toBe('/api/applications/7/offer')
    expect(form.get('note')).toBe('Start Monday')
    expect(form.get('file')).toBeInstanceOf(File)
    expect(result.offerFile?.name).toBe('Contract.pdf')
  })

  it('takes only PDF or DOCX up to 10 MB', () => {
    expect(offerFileProblem({ name: 'Contract.PDF', size: 1000 })).toBeNull()
    expect(offerFileProblem({ name: 'contract.docx', size: 1000 })).toBeNull()
    expect(offerFileProblem({ name: 'contract.png', size: 1000 })).toBe('Choose a PDF or DOCX file.')
    expect(offerFileProblem({ name: 'big.pdf', size: 11 * 1024 * 1024 })).toBe('The file must be 10 MB or smaller.')
  })

  it('shows the file field only when the dialog asks for one', () => {
    const base = { open: true, title: 'Send an offer?', description: 'x', confirmLabel: 'Send offer', onConfirm: () => {}, onCancel: () => {} }
    expect(renderToStaticMarkup(<ConfirmActionDialog {...base} />)).not.toContain('type="file"')
    const html = renderToStaticMarkup(<ConfirmActionDialog {...base} fileLabel="Attach a file, for example the contract" />)
    expect(html).toContain('type="file"')
    expect(html).toContain('Attach a file, for example the contract')
  })

  it('shows the candidate the file next to the offer', () => {
    const application = applicationDetailSchema.parse(detail)
    const html = renderToStaticMarkup(<OfferCard application={application} company="Acme" onAccept={() => {}} onDecline={() => {}} />)
    expect(html).toContain('Contract.pdf')
    expect(html).toContain('Open offer file')
  })
})

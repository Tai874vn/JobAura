/**
 * Small helpers that read the seller's ID, profile link, display name, and avatar URL from a Job object.
 * Provides safe fallbacks when user details are missing.
 *
 * Calls: nothing from this project
 * Used by:
 *   - app/jobs/[id]/page.tsx
 *   - features/jobs/components/browse/job-card.tsx
 *   - features/jobs/components/browse/job-result-card.tsx
 *   - features/jobs/components/detail/job-detail-view.tsx
 *   - features/jobs/utils/jobs-browse-view.ts
 */

import type { Job } from '@/shared/schemas'

/** Returns the seller's user id from job.user.id or job.creatorId. */
export function getSellerId(job: Job) {
  return job.user?.id ?? job.creatorId
}

/** Returns the `/profile/:id` link for the job's seller, or undefined when the id is missing. */
export function getSellerHref(job: Job) {
  const sellerId = getSellerId(job)
  return sellerId ? `/profile/${sellerId}` : undefined
}

/** Returns the seller's trimmed display name, falling back to 'JobAura seller'. */
export function getSellerName(job: Job) {
  return job.user?.name?.trim() || 'JobAura seller'
}

/** Returns the seller's trimmed avatar URL, or undefined when absent. */
export function getSellerAvatar(job: Job) {
  return job.user?.avatar?.trim() || undefined
}

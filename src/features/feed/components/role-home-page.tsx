'use client'

/**
 * Thin wrapper component for the home feed feature that renders FeedPage.
 * Kept for callers; every signed-in role (candidate, recruiter, admin) sees the same feed.
 *
 * Calls: FeedPage
 * Used by:
 *   - no file imports it (only tests, or not used)
 */

import { FeedPage } from './feed-page'

/** Direct export kept for callers; FeedLayout lets candidates, recruiters and admins in. */
export function RoleHomePage() {
  return <FeedPage />
}

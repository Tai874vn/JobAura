/**
 * Defines account and signup roles, signup role descriptions, role access checks, and post-login redirect paths.
 *
 * Calls: safeInternalPath
 * Used by:
 *   - 10 files, for example features/auth/components/auth-form-layout.tsx, features/auth/components/auth-forms.tsx, features/auth/components/google-signup-role-modal.tsx
 */

import { safeInternalPath } from './session-routing'

export const accountRoles = ['user', 'employer', 'admin'] as const
export const signupRoles = ['user', 'employer'] as const

export type AccountRole = (typeof accountRoles)[number]
export type SignupRole = (typeof signupRoles)[number]

export const signupRoleOptions: Array<{
  value: SignupRole
  label: string
  description: string
}> = [
  {
    value: 'user',
    label: 'Candidate',
    description: 'Find hiring posts and apply, build your resume, and post your portfolio so recruiters can find you.',
  },
  {
    value: 'employer',
    label: 'Recruiter',
    description: 'Publish hiring posts, find candidates, and start hiring conversations.',
  },
]

/** Returns true when value is one of the known account roles (user, employer or admin). */
export function isAccountRole(value: unknown): value is AccountRole {
  return typeof value === 'string' && accountRoles.includes(value as AccountRole)
}

/** Returns true when the role is allowed to browse the candidate directory (employer or admin). */
export function canAccessCandidateDirectory(role?: string | null) {
  return role === 'employer' || role === 'admin'
}

/** Returns true when the role is allowed to use candidate tools like resumes and applications (user or admin). */
export function canAccessCandidateTools(role?: string | null) {
  return role === 'user' || role === 'admin'
}

/** Returns true when allowedRoles is empty or includes the given valid account role. */
export function canAccessRole(role: string | null | undefined, allowedRoles?: readonly AccountRole[]) {
  if (!allowedRoles?.length) return true
  return isAccountRole(role) && allowedRoles.includes(role)
}

/** Picks the post-sign-in path: a safe nextPath when present, otherwise /admin, /my-hiring-posts or /. */
export function getSignedInRedirect(user?: { role?: string | null } | null, nextPath?: string | null) {
  const safeNextPath = safeInternalPath(nextPath)
  if (safeNextPath) return safeNextPath
  if (user?.role === 'admin') return '/admin'
  if (user?.role === 'employer') return '/my-hiring-posts'
  return '/'
}

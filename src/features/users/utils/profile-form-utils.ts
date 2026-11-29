/**
 * Small form utilities for profile and resume settings editors. Updates or removes items in array state, strips empty fields from objects, formats date input values, and formats file sizes.
 *
 * Calls: nothing from this project
 * Used by:
 *   - features/workspace/components/settings/profile-settings-editor.tsx
 *   - features/workspace/components/settings/resume-settings-section.tsx
 *   - features/workspace/hooks/use-profile-settings.ts
 */

import type { Dispatch, SetStateAction } from 'react'

/** Merges patch into the item at index in a React array state setter. */
export function updateList<T>(
  setter: Dispatch<SetStateAction<T[]>>,
  index: number,
  patch: Partial<T>,
) {
  setter((items) => items.map((item, itemIndex) => (
    itemIndex === index ? { ...item, ...patch } : item
  )))
}

/** Removes the item at index from a React array state setter. */
export function removeListItem<T>(setter: Dispatch<SetStateAction<T[]>>, index: number) {
  setter((items) => items.filter((_, itemIndex) => itemIndex !== index))
}

/** Returns a shallow copy of value with empty-string, undefined, and null entries removed. */
export function cleanObject<T extends Record<string, unknown>>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => (
      entry !== '' && entry !== undefined && entry !== null
    )),
  ) as T
}

/** Slices an ISO date string to YYYY-MM-DD for a date input, or returns an empty string. */
export function toDateInput(value?: string | null) {
  return value ? value.slice(0, 10) : ''
}

/** Formats a byte count as a human-readable B, KB, or MB string. */
export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Shared chat data and custom event helpers for the chat drawer and contract panels.
 * Checks when room history needs to load, merges fetched and live messages without duplicates, and parses jobaura:open-chat event payloads.
 *
 * Calls: nothing from this project
 * Used by:
 *   - features/chat/components/chat-shell.tsx
 *   - features/chat/components/lazy-chat-shell.tsx
 *   - features/chat/hooks/use-chat-room-selection.ts
 *   - features/chat/hooks/use-chat-socket.ts
 *   - features/contracts/components/contract/contract-panel.tsx
 *   - features/contracts/components/proposal/proposal-panel.tsx
 */

/** Returns true when a room is selected and its message history is not yet in the store. */
export function shouldLoadRoomMessages(
  activeRoomId: number | null,
  messagesByRoom: Record<number, unknown[]>
) {
  return Boolean(activeRoomId && !messagesByRoom[activeRoomId])
}

/**
 * Merges freshly loaded room history with any live messages already received over Socket.IO.
 * Deduplicates by message id while keeping history first and newly arrived messages at the end.
 */
export function mergeRoomMessages<T extends { id: number }>(fetched: T[], existing: T[] = []): T[] {
  if (!existing.length) return fetched
  const seen = new Set(fetched.map((message) => message.id))
  const appended = existing.filter((message) => !seen.has(message.id))
  return appended.length ? [...fetched, ...appended] : fetched
}

/** What `jobaura:open-chat` asks for: a room, or the direct room with one person. */
export type OpenChatRequest = { roomId?: number; userId?: number }

export const openChatEventName = 'jobaura:open-chat'

/** Reads the event's `detail`. A room id wins over a user id. Anything else is ignored (null). */
export function parseOpenChatRequest(detail: unknown): OpenChatRequest | null {
  const value = (detail && typeof detail === 'object' ? detail : {}) as Record<string, unknown>
  const id = (key: string) => (typeof value[key] === 'number' && Number.isInteger(value[key]) && (value[key] as number) > 0 ? (value[key] as number) : null)
  const roomId = id('roomId')
  if (roomId) return { roomId }
  const userId = id('userId')
  return userId ? { userId } : null
}

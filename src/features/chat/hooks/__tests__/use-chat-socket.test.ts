import { describe, expect, it } from 'vitest'
import { USER_TYPING_EVENT } from '../use-chat-socket'

describe('useChatSocket', () => {
  // The backend (NestjsBE chat.gateway.ts handleTyping) sends typing updates to the other members as
  // "user-typing". The browser sends "typing" but must listen for "user-typing", or "… is typing" never shows.
  it('listens for the event name the server sends typing updates with', () => {
    expect(USER_TYPING_EVENT).toBe('user-typing')
  })
})

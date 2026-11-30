import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ChatRoomList } from '../chat-room-list'

describe('ChatRoomList', () => {
  // The drawer is a fixed-height grid. Without min-h-0 a long room list makes the grid row taller than the
  // drawer, and the reply box at the bottom of the conversation is cut off (seen with recruiters, who have
  // one chat per applicant).
  it('lets its own list scroll instead of growing the chat drawer', () => {
    const html = renderToStaticMarkup(
      <ChatRoomList
        rooms={[]}
        activeRoomId={null}
        userId={1}
        onlineUserIds={[]}
        isPending={false}
        isError={false}
        hasData
        error={null}
        onRetry={() => {}}
        onSelectRoom={() => {}}
      />
    )
    const aside = html.match(/<aside class="([^"]*)"/)?.[1] ?? ''
    expect(aside.split(' ')).toContain('min-h-0')
  })
})

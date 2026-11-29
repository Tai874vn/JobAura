/**
 * Pure data helpers for the home feed and post discussions.
 * Merges and deduplicates paged posts, comments, and replies, and updates post like, save, and comment counts without mutating inputs.
 *
 * Calls: nothing from this project
 * Used by:
 *   - features/feed/components/comment-thread.tsx
 *   - features/feed/components/feed-page.tsx
 *   - features/feed/components/post-discussion-modal.tsx
 *   - features/feed/utils/discussion-cache.ts
 */

import type { InfiniteData } from '@tanstack/react-query'
import type { FeedPage, FeedPost, PostComment } from '@/shared/schemas'

export type CommentPage = { data: PostComment[]; nextCursor: number | null }
export type CommentCache = InfiniteData<CommentPage, number | null>

/** Flattens paginated feed pages into a single list of posts deduplicated by id. */
export function mergeFeedPages(pages: FeedPage[] | undefined) {
  const seen = new Set<number>()
  return (pages ?? []).flatMap((page) =>
    page.data.filter((post) => {
      if (seen.has(post.id)) return false
      seen.add(post.id)
      return true
    })
  )
}

/** Returns a copy of post with viewerHasLiked set to liked and likeCount adjusted accordingly. */
export function togglePostLike(post: FeedPost, liked: boolean): FeedPost {
  if (post.viewerHasLiked === liked) return post
  return {
    ...post,
    viewerHasLiked: liked,
    likeCount: Math.max(0, post.likeCount + (liked ? 1 : -1)),
  }
}

/** Returns a copy of post with viewerHasSaved updated to saved when it changed. */
export function togglePostSaved(post: FeedPost, saved: boolean): FeedPost {
  return post.viewerHasSaved === saved ? post : { ...post, viewerHasSaved: saved }
}

/** Combines root comments from multiple arrays, deduplicates by id, and sorts oldest first. */
export function mergeComments(groups: PostComment[][]): PostComment[] {
  const comments = dedupeComments(groups.flat().filter((comment) => comment.parentId == null))
  return comments.sort((left, right) => {
    const timeDifference = new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
    return timeDifference || left.id - right.id
  })
}

/** Returns a copy of post with a newly added comment or reply reflected in commentCount and recentComments. */
export function addCommentToPost(post: FeedPost, comment: PostComment, limit = 5): FeedPost {
  if (comment.parentId != null) {
    return {
      ...post,
      commentCount: post.commentCount + 1,
      recentComments: adjustRootReplyCount(post.recentComments, comment.parentId, 1),
    }
  }
  const exists = post.recentComments.some((item) => item.id === comment.id)
  const recentComments = mergeComments([post.recentComments, [comment]]).slice(-limit)
  return {
    ...post,
    commentCount: exists ? post.commentCount : post.commentCount + 1,
    recentComments,
  }
}

/** Prepends a new comment to the first page of a comment infinite-query cache without duplicates. */
export function appendCommentToPages(
  cache: CommentCache | undefined,
  comment: PostComment
): CommentCache | undefined {
  if (!cache?.pages.length) return cache
  const [firstPage, ...remainingPages] = cache.pages
  return {
    ...cache,
    pages: [
      { ...firstPage, data: dedupeComments([comment, ...firstPage.data]) },
      ...remainingPages,
    ],
  }
}

/** Replaces a matching comment in post.recentComments with its updated copy. */
export function updateCommentInPost(post: FeedPost, comment: PostComment): FeedPost {
  return {
    ...post,
    recentComments: post.recentComments.map((item) => item.id === comment.id ? comment : item),
  }
}

/** Replaces a matching comment across every page in a comment infinite-query cache. */
export function updateCommentInPages(
  cache: CommentCache | undefined,
  comment: PostComment
): CommentCache | undefined {
  if (!cache) return cache
  return {
    ...cache,
    pages: cache.pages.map((page) => ({
      ...page,
      data: page.data.map((item) => item.id === comment.id ? comment : item),
    })),
  }
}

/** Removes a deleted comment or reply from post.recentComments and decrements commentCount (including nested replies for root comments). */
export function removeCommentFromPost(post: FeedPost, comment: PostComment): FeedPost {
  return {
    ...post,
    commentCount: Math.max(0, post.commentCount - 1 - (comment.parentId == null ? comment.replyCount : 0)),
    recentComments: comment.parentId == null
      ? post.recentComments.filter((item) => item.id !== comment.id)
      : adjustRootReplyCount(post.recentComments, comment.parentId, -1),
  }
}

/** Adjusts the replyCount of the root comment matching rootId by delta, clamped at zero. */
export function adjustRootReplyCount(comments: PostComment[], rootId: number, delta: number) {
  return comments.map((comment) => comment.id === rootId
    ? { ...comment, replyCount: Math.max(0, comment.replyCount + delta) }
    : comment)
}

/** Combines reply arrays, deduplicates by id, and sorts newest (highest id) first. */
export function mergeReplies(groups: PostComment[][]) {
  return dedupeComments(groups.flat()).sort((left, right) => right.id - left.id)
}

/** Filters out the comment with commentId from every page of a comment infinite-query cache. */
export function removeCommentFromPages(
  cache: CommentCache | undefined,
  commentId: number
): CommentCache | undefined {
  if (!cache) return cache
  return {
    ...cache,
    pages: cache.pages.map((page) => ({
      ...page,
      data: page.data.filter((comment) => comment.id !== commentId),
    })),
  }
}

function dedupeComments(comments: PostComment[]) {
  const seen = new Set<number>()
  return comments.filter((comment) => {
    if (seen.has(comment.id)) return false
    seen.add(comment.id)
    return true
  })
}

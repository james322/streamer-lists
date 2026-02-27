import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  users: defineTable({
    twitchId: v.string(),
    username: v.string(),
    displayName: v.string(),
    avatar: v.optional(v.string()),
    email: v.optional(v.string()),
    accessToken: v.optional(v.string()),
    refreshToken: v.optional(v.string()),
  }).index('by_twitch_id', ['twitchId']),

  lists: defineTable({
    userId: v.id('users'),
    name: v.string(),
    isPrivate: v.boolean(),
  }).index('by_user', ['userId']),

  listStreamers: defineTable({
    listId: v.id('lists'),
    twitchUsername: v.string(),
    twitchId: v.optional(v.string()),
    displayName: v.optional(v.string()),
    order: v.number(),
  })
    .index('by_list', ['listId'])
    .index('by_list_username', ['listId', 'twitchUsername']),

  groups: defineTable({
    userId: v.id('users'),
    name: v.string(),
    listIds: v.array(v.id('lists')),
  }).index('by_user', ['userId']),
})

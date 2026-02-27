import { v } from 'convex/values'
import { mutation, query } from './_generated/server'

export const getOrCreateUser = mutation({
  args: {
    twitchId: v.string(),
    username: v.string(),
    displayName: v.string(),
    avatar: v.optional(v.string()),
    email: v.optional(v.string()),
    accessToken: v.optional(v.string()),
    refreshToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('users')
      .withIndex('by_twitch_id', (q) => q.eq('twitchId', args.twitchId))
      .first()

    if (existing) {
      await ctx.db.patch(existing._id, {
        username: args.username,
        displayName: args.displayName,
        avatar: args.avatar,
        email: args.email,
        ...(args.accessToken && { accessToken: args.accessToken }),
        ...(args.refreshToken && { refreshToken: args.refreshToken }),
      })
      return existing._id
    }

    return await ctx.db.insert('users', args)
  },
})

export const getUserByTwitchId = query({
  args: { twitchId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('users')
      .withIndex('by_twitch_id', (q) => q.eq('twitchId', args.twitchId))
      .first()
  },
})

export const getUser = query({
  args: { userId: v.id('users') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId)
  },
})

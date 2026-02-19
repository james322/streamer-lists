import { v } from 'convex/values'
import { mutation, query } from './_generated/server'

export const getListStreamers = query({
  args: { listId: v.id('lists') },
  handler: async (ctx, args) => {
    const streamers = await ctx.db
      .query('listStreamers')
      .withIndex('by_list', (q) => q.eq('listId', args.listId))
      .collect()

    return streamers.sort((a, b) => a.order - b.order)
  },
})

export const getAllUserStreamers = query({
  args: { userId: v.id('users') },
  handler: async (ctx, args) => {
    const lists = await ctx.db
      .query('lists')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .collect()

    const listIds = lists.map((l) => l._id)

    const allStreamers = await Promise.all(
      listIds.map(async (listId) => {
        const streamers = await ctx.db
          .query('listStreamers')
          .withIndex('by_list', (q) => q.eq('listId', listId))
          .collect()
        return streamers
      }),
    )

    return allStreamers.flat()
  },
})

export const addStreamer = mutation({
  args: {
    listId: v.id('lists'),
    userId: v.id('users'),
    twitchUsername: v.string(),
    twitchId: v.optional(v.string()),
    displayName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Verify user owns the list
    const list = await ctx.db.get(args.listId)
    if (!list || list.userId !== args.userId) {
      throw new Error(
        'Unauthorized: You can only add streamers to your own lists',
      )
    }

    const existing = await ctx.db
      .query('listStreamers')
      .withIndex('by_list', (q) => q.eq('listId', args.listId))
      .collect()

    const alreadyExists = existing.find(
      (s) =>
        s.twitchUsername.toLowerCase() === args.twitchUsername.toLowerCase(),
    )
    if (alreadyExists) {
      return alreadyExists._id
    }

    const maxOrder = existing.reduce((max, s) => Math.max(max, s.order), -1)

    return await ctx.db.insert('listStreamers', {
      listId: args.listId,
      twitchUsername: args.twitchUsername,
      twitchId: args.twitchId,
      displayName: args.displayName,
      order: maxOrder + 1,
    })
  },
})

export const removeStreamer = mutation({
  args: { streamerId: v.id('listStreamers'), userId: v.id('users') },
  handler: async (ctx, args) => {
    // Get the streamer and verify the list ownership
    const streamer = await ctx.db.get(args.streamerId)
    if (!streamer) {
      throw new Error('Streamer not found')
    }

    const list = await ctx.db.get(streamer.listId)
    if (!list || list.userId !== args.userId) {
      throw new Error(
        'Unauthorized: You can only remove streamers from your own lists',
      )
    }

    await ctx.db.delete(args.streamerId)
  },
})

export const reorderStreamers = mutation({
  args: {
    listId: v.id('lists'),
    userId: v.id('users'),
    streamerIds: v.array(v.id('listStreamers')),
  },
  handler: async (ctx, args) => {
    // Verify user owns the list
    const list = await ctx.db.get(args.listId)
    if (!list || list.userId !== args.userId) {
      throw new Error(
        'Unauthorized: You can only reorder streamers in your own lists',
      )
    }

    for (let i = 0; i < args.streamerIds.length; i++) {
      await ctx.db.patch(args.streamerIds[i], { order: i })
    }
  },
})

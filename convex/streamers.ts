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

export const addStreamer = mutation({
  args: {
    listId: v.id('lists'),
    twitchUsername: v.string(),
    twitchId: v.optional(v.string()),
    displayName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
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
  args: { streamerId: v.id('listStreamers') },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.streamerId)
  },
})

export const reorderStreamers = mutation({
  args: {
    listId: v.id('lists'),
    streamerIds: v.array(v.id('listStreamers')),
  },
  handler: async (ctx, args) => {
    for (let i = 0; i < args.streamerIds.length; i++) {
      await ctx.db.patch(args.streamerIds[i], { order: i })
    }
  },
})

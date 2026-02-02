import { v } from 'convex/values'
import { mutation, query } from './_generated/server'

export const getUserLists = query({
  args: { userId: v.id('users') },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('lists')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .collect()
  },
})

export const getList = query({
  args: { listId: v.id('lists') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.listId)
  },
})

export const createList = mutation({
  args: {
    userId: v.id('users'),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert('lists', {
      userId: args.userId,
      name: args.name,
    })
  },
})

export const updateList = mutation({
  args: {
    listId: v.id('lists'),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.listId, { name: args.name })
  },
})

export const deleteList = mutation({
  args: { listId: v.id('lists') },
  handler: async (ctx, args) => {
    const streamers = await ctx.db
      .query('listStreamers')
      .withIndex('by_list', (q) => q.eq('listId', args.listId))
      .collect()

    for (const streamer of streamers) {
      await ctx.db.delete(streamer._id)
    }

    await ctx.db.delete(args.listId)
  },
})

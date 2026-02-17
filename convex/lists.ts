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
  args: { listId: v.id('lists'), userId: v.optional(v.id('users')) },
  handler: async (ctx, args) => {
    const list = await ctx.db.get(args.listId)
    if (!list) return null

    // If list is private, only the owner can view it
    if (list.isPrivate && list.userId !== args.userId) {
      return null
    }

    return list
  },
})

export const createList = mutation({
  args: {
    userId: v.id('users'),
    name: v.string(),
    isPrivate: v.boolean(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert('lists', {
      userId: args.userId,
      name: args.name,
      isPrivate: args.isPrivate,
    })
  },
})

export const updateList = mutation({
  args: {
    listId: v.id('lists'),
    userId: v.id('users'),
    name: v.string(),
    isPrivate: v.boolean(),
  },
  handler: async (ctx, args) => {
    const list = await ctx.db.get(args.listId)
    if (!list || list.userId !== args.userId) {
      throw new Error('Unauthorized: You can only update your own lists')
    }
    await ctx.db.patch(args.listId, {
      name: args.name,
      isPrivate: args.isPrivate,
    })
  },
})

export const deleteList = mutation({
  args: { listId: v.id('lists'), userId: v.id('users') },
  handler: async (ctx, args) => {
    const list = await ctx.db.get(args.listId)
    if (!list || list.userId !== args.userId) {
      throw new Error('Unauthorized: You can only delete your own lists')
    }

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

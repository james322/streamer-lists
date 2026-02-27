import { v } from 'convex/values'
import { Filter } from 'bad-words'
import { mutation, query } from './_generated/server'

const filter = new Filter()

function validateName(name: string, fieldName: string): void {
  if (!name || name.length < 1 || name.length > 100) {
    throw new Error(`${fieldName} must be between 1 and 100 characters`)
  }
  if (!/^[a-zA-Z0-9\-_\s]+$/.test(name)) {
    throw new Error(
      `${fieldName} can only contain letters, numbers, dashes, underscores, and spaces`,
    )
  }
  if (filter.isProfane(name)) {
    throw new Error(`${fieldName} contains inappropriate language`)
  }
}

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
    validateName(args.name, 'List name')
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
    validateName(args.name, 'List name')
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

    // Clean up groups that reference this list
    const allGroups = await ctx.db.query('groups').collect()
    for (const group of allGroups) {
      if (group.listIds.includes(args.listId)) {
        const newListIds = group.listIds.filter((id) => id !== args.listId)
        await ctx.db.patch(group._id, { listIds: newListIds })
      }
    }

    await ctx.db.delete(args.listId)
  },
})

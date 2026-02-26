import { v } from 'convex/values'
import { mutation, query } from './_generated/server'

export const getUserGroups = query({
  args: { userId: v.id('users') },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('groups')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .collect()
  },
})

export const getGroup = query({
  args: { groupId: v.id('groups'), userId: v.optional(v.id('users')) },
  handler: async (ctx, args) => {
    const group = await ctx.db.get(args.groupId)
    if (!group) {
      return null
    }

    // Get all lists in the group
    const lists = await Promise.all(
      group.listIds.map((listId) => ctx.db.get(listId)),
    )

    // Check if any list is private
    const hasPrivateList = lists.some((list) => list?.isPrivate)

    // If group has private lists, only the creator can view it
    if (hasPrivateList && group.userId !== args.userId) {
      return null
    }

    return group
  },
})

export const createGroup = mutation({
  args: {
    userId: v.id('users'),
    name: v.string(),
    listIds: v.array(v.id('lists')),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert('groups', {
      userId: args.userId,
      name: args.name,
      listIds: args.listIds,
    })
  },
})

export const updateGroup = mutation({
  args: {
    groupId: v.id('groups'),
    userId: v.id('users'),
    name: v.string(),
    listIds: v.array(v.id('lists')),
  },
  handler: async (ctx, args) => {
    const group = await ctx.db.get(args.groupId)
    if (!group || group.userId !== args.userId) {
      throw new Error('Unauthorized: You can only update your own groups')
    }
    await ctx.db.patch(args.groupId, {
      name: args.name,
      listIds: args.listIds,
    })
  },
})

export const deleteGroup = mutation({
  args: { groupId: v.id('groups'), userId: v.id('users') },
  handler: async (ctx, args) => {
    const group = await ctx.db.get(args.groupId)
    if (!group || group.userId !== args.userId) {
      throw new Error('Unauthorized: You can only delete your own groups')
    }
    await ctx.db.delete(args.groupId)
  },
})

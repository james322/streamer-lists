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

    // Filter out lists that no longer exist
    const existingLists = await Promise.all(
      group.listIds.map((listId) => ctx.db.get(listId)),
    )

    const validListIds = group.listIds.filter(
      (_, index) => existingLists[index] !== null,
    )

    // Check if any remaining list is private
    const hasPrivateList = existingLists
      .filter((list): list is NonNullable<typeof list> => list !== null)
      .some((list) => list.isPrivate)

    // If group has private lists, only the creator can view it
    if (hasPrivateList && group.userId !== args.userId) {
      return null
    }

    return { ...group, listIds: validListIds }
  },
})

export const createGroup = mutation({
  args: {
    userId: v.id('users'),
    name: v.string(),
    listIds: v.array(v.id('lists')),
  },
  handler: async (ctx, args) => {
    validateName(args.name, 'Group name')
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
    validateName(args.name, 'Group name')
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

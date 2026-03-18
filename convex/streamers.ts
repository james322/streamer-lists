import { v } from 'convex/values'
import { action, mutation, query } from './_generated/server'
import { authComponent, createAuth } from './auth'
import type { GenericCtx } from '@convex-dev/better-auth'
import type { DataModel } from './_generated/dataModel'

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

    // Check for duplicates using the new index
    const existing = await ctx.db
      .query('listStreamers')
      .withIndex('by_list_username', (q) =>
        q
          .eq('listId', args.listId)
          .eq('twitchUsername', args.twitchUsername.toLowerCase()),
      )
      .first()

    if (existing) {
      return existing._id
    }

    // Get max order for new streamer and check limit
    const allStreamers = await ctx.db
      .query('listStreamers')
      .withIndex('by_list', (q) => q.eq('listId', args.listId))
      .collect()

    if (allStreamers.length >= 100) {
      throw new Error('Lists are limited to 100 streamers')
    }

    const maxOrder = allStreamers.reduce((max, s) => Math.max(max, s.order), -1)

    return await ctx.db.insert('listStreamers', {
      listId: args.listId,
      twitchUsername: args.twitchUsername.toLowerCase(),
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

export const getTwitchAccessToken = action({
  args: {},
  handler: async (ctx: GenericCtx<DataModel>) => {
    try {
      const { auth, headers } = await authComponent.getAuth(createAuth, ctx)
      const session = await auth.api.getSession({ headers })
      if (!session) {
        return null
      }

      const accounts = await auth.api.listUserAccounts({ headers })
      const twitchAccount = accounts.find(
        (acc: { providerId: string }) => acc.providerId === 'twitch',
      )
      if (!twitchAccount) {
        return null
      }

      const token = await auth.api.getAccessToken({
        body: { providerId: 'twitch' },
        headers,
      })

      if (
        token.accessTokenExpiresAt &&
        token.accessTokenExpiresAt.getTime() < Date.now()
      ) {
        const refreshed = await auth.api.refreshToken({
          body: { providerId: 'twitch' },
          headers,
        })
        return refreshed.accessToken ?? null
      }

      return token.accessToken
    } catch (error) {
      console.error('getTwitchAccessToken error:', error)
      return null
    }
  },
})

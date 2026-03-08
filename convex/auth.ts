import { betterAuth } from 'better-auth/minimal'
import { createClient } from '@convex-dev/better-auth'
import { convex } from '@convex-dev/better-auth/plugins'
import { v } from 'convex/values'
import authConfig from './auth.config'
import { components } from './_generated/api'
import { query } from './_generated/server'
import type { GenericCtx } from '@convex-dev/better-auth'
import type { DataModel } from './_generated/dataModel'

// The component client has methods needed for integrating Convex with Better Auth,
// as well as helper methods for general use.
export const authComponent = createClient<DataModel>(components.betterAuth)

export const createAuth = (ctx: GenericCtx<DataModel>) => {
  const siteUrl = process.env.SITE_URL ?? 'http://localhost:3000'

  return betterAuth({
    baseURL: siteUrl,
    database: authComponent.adapter(ctx),
    socialProviders: {
      twitch: {
        clientId: process.env.TWITCH_CLIENT_ID!,
        clientSecret: process.env.TWITCH_CLIENT_SECRET!,
      },
    },
    trustedOrigins: [siteUrl, 'http://localhost:3000', 'http://127.0.0.1:3000'],
    plugins: [
      // The Convex plugin is required for Convex compatibility
      convex({ authConfig }),
    ],
  })
}

// Example function for getting the current user
// Feel free to edit, omit, etc.
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    return await authComponent.getAuthUser(ctx)
  },
})

// Get the Twitch account for a user (including access token)
export const getTwitchAccount = query({
  args: { userId: v.string() },
  handler: async (
    ctx,
    args,
  ): Promise<{
    accessToken: string
    refreshToken: string | null
    accountId: string
  } | null> => {
    // Find the account for this Better Auth user
    const account: {
      accessToken: string
      refreshToken: string | null
      accountId: string
    } | null = await ctx.runQuery(components.betterAuth.adapter.findOne, {
      model: 'account',
      where: [
        { field: 'userId', operator: 'eq', value: args.userId },
        { field: 'providerId', operator: 'eq', value: 'twitch' },
      ],
    })

    if (!account) {
      return null
    }

    return {
      accessToken: account.accessToken,
      refreshToken: account.refreshToken,
      accountId: account.accountId,
    }
  },
})

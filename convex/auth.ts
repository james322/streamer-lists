import { betterAuth } from 'better-auth/minimal'
import { createClient } from '@convex-dev/better-auth'
import { convex } from '@convex-dev/better-auth/plugins'
import { v } from 'convex/values'
import authConfig from './auth.config'
import { components } from './_generated/api'
import { action, query } from './_generated/server'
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

// Get a valid Twitch access token (auto-refreshes if expired)
// This uses Better Auth's built-in getAccessToken which handles refresh automatically
export const getTwitchAccessToken = action({
  args: {},
  handler: async (
    ctx,
  ): Promise<{ accessToken: string; error: string | null }> => {
    try {
      // Get current user
      const user = await authComponent.getAuthUser(ctx)
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (!user) {
        return { accessToken: '', error: 'Not authenticated' }
      }

      // Get the account info to find the accountId
      const account = (await ctx.runQuery(
        components.betterAuth.adapter.findOne,
        {
          model: 'account',
          where: [
            { field: 'userId', operator: 'eq', value: user._id },
            { field: 'providerId', operator: 'eq', value: 'twitch' },
          ],
        },
      )) as { accountId: string; accessToken: string } | null

      if (!account) {
        return { accessToken: '', error: 'No Twitch account found' }
      }

      // Use Better Auth's built-in getAccessToken which auto-refreshes expired tokens
      // We need to create an auth instance and call the API
      const auth = createAuth(ctx)

      // Call Better Auth's getAccessToken endpoint internally
      // This will automatically refresh the token if it's expired
      const result = await auth.api.getAccessToken({
        body: {
          providerId: 'twitch',
          accountId: account.accountId,
        },
      })

      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (!result || !result.accessToken) {
        return { accessToken: '', error: 'Failed to get access token' }
      }

      return { accessToken: result.accessToken, error: null }
    } catch (error) {
      console.error('Error getting Twitch access token:', error)
      return { accessToken: '', error: 'Failed to get access token' }
    }
  },
})

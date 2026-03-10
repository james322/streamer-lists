import { betterAuth } from 'better-auth/minimal'
import { createClient } from '@convex-dev/better-auth'
import { convex } from '@convex-dev/better-auth/plugins'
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
        scopes: ['user:read:email'],
        refreshAccessToken: async (refreshToken: string) => {
          console.log('[Better Auth Debug] Refreshing Twitch token...')
          console.log(
            '[Better Auth Debug] Refresh token provided:',
            refreshToken.slice(0, 10) + '...',
          )

          const refreshUrl = 'https://id.twitch.tv/oauth2/token'
          const params = new URLSearchParams({
            client_id: process.env.TWITCH_CLIENT_ID!,
            client_secret: process.env.TWITCH_CLIENT_SECRET!,
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
          })

          console.log('[Better Auth Debug] POST', refreshUrl)
          console.log(
            '[Better Auth Debug] Request body:',
            params.toString().replace(refreshToken, '[REDACTED]'),
          )

          try {
            const response = await fetch(refreshUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
              },
              body: params.toString(),
            })

            console.log(
              '[Better Auth Debug] Response status:',
              response.status,
              response.statusText,
            )

            if (!response.ok) {
              const errorText = await response.text()
              console.error(
                '[Better Auth Debug] Token refresh failed:',
                errorText,
              )
              throw new Error(`Failed to refresh token: ${errorText}`)
            }

            const data = (await response.json()) as {
              access_token: string
              refresh_token?: string
              expires_in: number
            }
            console.log('[Better Auth Debug] Token refresh successful')
            console.log(
              '[Better Auth Debug] New access token:',
              data.access_token.slice(0, 10) + '...',
            )
            console.log(
              '[Better Auth Debug] New refresh token exists:',
              !!data.refresh_token,
            )

            return {
              accessToken: data.access_token,
              refreshToken: data.refresh_token,
              accessTokenExpiresAt: new Date(
                Date.now() + data.expires_in * 1000,
              ),
            }
          } catch (error) {
            console.error(
              '[Better Auth Debug] Exception during token refresh:',
              error,
            )
            throw error
          }
        },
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

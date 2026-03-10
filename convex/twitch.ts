import { v } from 'convex/values'
import { mutation } from './_generated/server'

let cachedAppToken: { token: string; expiresAt: number } | null = null

async function getAppToken(): Promise<string | null> {
  if (cachedAppToken && cachedAppToken.expiresAt > Date.now()) {
    return cachedAppToken.token
  }

  const clientId = process.env.TWITCH_CLIENT_ID
  const clientSecret = process.env.TWITCH_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    console.error('Missing Twitch credentials')
    return null
  }

  const response = await fetch('https://id.twitch.tv/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'client_credentials',
    }),
  })

  if (!response.ok) {
    return null
  }

  const data = (await response.json()) as {
    access_token: string
    expires_in: number
  }
  cachedAppToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  }
  return data.access_token
}

// Used by multi.tsx to look up Twitch user info by username
export const getTwitchUserByUsernameFromClient = mutation({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const accessToken = await getAppToken()
    if (!accessToken) return null

    const clientId = process.env.TWITCH_CLIENT_ID
    if (!clientId) return null

    const response = await fetch(
      `https://api.twitch.tv/helix/users?login=${encodeURIComponent(args.username)}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Client-Id': clientId,
        },
      },
    )

    if (!response.ok) return null

    const data = (await response.json()) as {
      data: Array<{
        id: string
        login: string
        display_name: string
      }>
    }

    if (data.data.length === 0) return null

    return {
      id: data.data[0].id,
      login: data.data[0].login,
      displayName: data.data[0].display_name,
    }
  },
})

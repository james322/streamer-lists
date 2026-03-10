import { v } from 'convex/values'
import { action, mutation, query } from './_generated/server'
import { api } from './_generated/api'
import { authComponent } from './auth'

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

export const getLiveStreams = action({
  args: {
    usernames: v.array(v.string()),
  },
  handler: async (
    ctx,
    args,
  ): Promise<{ streams: Array<string>; error: string | null }> => {
    console.log('[getLiveStreams] Called with usernames:', args.usernames)

    if (args.usernames.length === 0) {
      console.log('[getLiveStreams] No usernames provided')
      return { streams: [], error: null }
    }

    const MAX_USERNAMES = 100
    if (args.usernames.length > MAX_USERNAMES) {
      return { streams: [], error: 'Too many usernames' }
    }

    const clientId = process.env.TWITCH_CLIENT_ID
    if (!clientId) {
      console.log('[getLiveStreams] Missing TWITCH_CLIENT_ID')
      return { streams: [], error: 'Server configuration error' }
    }

    // Get a valid access token using Better Auth's built-in method (auto-refreshes if expired)
    const tokenResult = await ctx.runAction(api.auth.getTwitchAccessToken, {})

    if (tokenResult.error || !tokenResult.accessToken) {
      console.log(
        '[getLiveStreams] Failed to get access token:',
        tokenResult.error,
      )
      return {
        streams: [],
        error: tokenResult.error || 'Authentication required',
      }
    }

    const params = new URLSearchParams()
    for (const username of args.usernames) {
      params.append('user_login', username)
    }

    console.log('[getLiveStreams] Fetching from Twitch API...')
    const response = await fetch(
      `https://api.twitch.tv/helix/streams?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${tokenResult.accessToken}`,
          'Client-Id': clientId,
        },
      },
    )

    console.log('[getLiveStreams] Twitch API response status:', response.status)

    if (!response.ok) {
      return { streams: [], error: 'Failed to check streams' }
    }

    const data = (await response.json()) as {
      data: Array<{ user_login: string }>
    }

    console.log('[getLiveStreams] Live streams found:', data.data.length)
    console.log(
      '[getLiveStreams] Stream usernames:',
      data.data.map((s) => s.user_login),
    )

    return {
      streams: data.data.map((stream) => stream.user_login.toLowerCase()),
      error: null,
    }
  },
})

interface SearchResult {
  users: Array<{
    id: string
    login: string
    display_name: string
    profile_image_url: string
    is_live: boolean
  }>
  error: string | null
}

export const searchStreamers = action({
  args: {
    query: v.string(),
  },
  handler: async (ctx, args): Promise<SearchResult> => {
    if (!args.query || args.query.length < 2) {
      return { users: [], error: null }
    }

    const MAX_QUERY_LENGTH = 100
    if (args.query.length > MAX_QUERY_LENGTH) {
      return { users: [], error: 'Query too long' }
    }

    if (!/^[a-zA-Z0-9\s\-_]+$/.test(args.query)) {
      return { users: [], error: 'Invalid query format' }
    }

    const clientId = process.env.TWITCH_CLIENT_ID
    if (!clientId) {
      return { users: [], error: 'Server configuration error' }
    }

    // Get a valid access token using Better Auth's built-in method (auto-refreshes if expired)
    const tokenResult: { accessToken: string; error: string | null } =
      await ctx.runAction(api.auth.getTwitchAccessToken, {})

    if (tokenResult.error || !tokenResult.accessToken) {
      return {
        users: [],
        error: tokenResult.error || 'Authentication required',
      }
    }

    const response = await fetch(
      `https://api.twitch.tv/helix/search/channels?query=${encodeURIComponent(args.query)}&first=10`,
      {
        headers: {
          Authorization: `Bearer ${tokenResult.accessToken}`,
          'Client-Id': clientId,
        },
      },
    )

    if (!response.ok) {
      return { users: [], error: 'Failed to search streamers' }
    }

    const data = (await response.json()) as {
      data: Array<{
        id: string
        broadcaster_login: string
        display_name: string
        thumbnail_url: string
        is_live: boolean
      }>
    }

    return {
      users: data.data.map((channel) => ({
        id: channel.id,
        login: channel.broadcaster_login,
        display_name: channel.display_name,
        profile_image_url: channel.thumbnail_url,
        is_live: channel.is_live,
      })),
      error: null,
    }
  },
})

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

    // Get the current authenticated user from the session
    const user = await authComponent.getAuthUser(ctx)
    console.log('[getLiveStreams] Auth user found:', !!user)

    if (!user) {
      return { streams: [], error: 'Authentication required' }
    }

    // Get the Better Auth account for this user with Twitch provider
    const account = await ctx.runQuery(api.auth.getTwitchAccount, {
      userId: user._id,
    })
    console.log('[getLiveStreams] Account found:', !!account)
    console.log('[getLiveStreams] Has accessToken:', !!account?.accessToken)

    if (!account?.accessToken) {
      return { streams: [], error: 'Authentication required' }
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
          Authorization: `Bearer ${account.accessToken}`,
          'Client-Id': clientId,
        },
      },
    )

    console.log('[getLiveStreams] Twitch API response status:', response.status)

    if (response.status === 401) {
      return { streams: [], error: 'Token expired' }
    }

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

export const searchStreamers = action({
  args: {
    query: v.string(),
  },
  handler: async (ctx, args) => {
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

    // Get the current authenticated user from the session

    const user = await authComponent.getAuthUser(ctx)
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!user) {
      return { users: [], error: 'Authentication required' }
    }

    // Get the Better Auth account for this user with Twitch provider
    const account = await ctx.runQuery(api.auth.getTwitchAccount, {
      userId: user._id,
    })

    if (!account?.accessToken) {
      return { users: [], error: 'Authentication required' }
    }

    const response = await fetch(
      `https://api.twitch.tv/helix/search/channels?query=${encodeURIComponent(args.query)}&first=10`,
      {
        headers: {
          Authorization: `Bearer ${account.accessToken}`,
          'Client-Id': clientId,
        },
      },
    )

    if (response.status === 401) {
      return { users: [], error: 'Token expired' }
    }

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

export const refreshUserAccessToken = mutation({
  args: { userId: v.id('users') },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId)
    if (!user?.refreshToken) {
      return null
    }

    const clientId = process.env.TWITCH_CLIENT_ID
    const clientSecret = process.env.TWITCH_CLIENT_SECRET

    if (!clientId || !clientSecret) {
      return null
    }

    const response = await fetch('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'refresh_token',
        refresh_token: user.refreshToken,
      }),
    })

    if (!response.ok) {
      await ctx.db.patch(args.userId, {
        accessToken: undefined,
        refreshToken: undefined,
      })
      return null
    }

    const data = (await response.json()) as {
      access_token: string
      refresh_token: string
    }

    await ctx.db.patch(args.userId, {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
    })
    return data.access_token
  },
})

export const updateUserTokens = mutation({
  args: {
    userId: v.id('users'),
    accessToken: v.string(),
    refreshToken: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      accessToken: args.accessToken,
      refreshToken: args.refreshToken,
    })
    return true
  },
})

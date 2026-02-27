import { v } from 'convex/values'
import { mutation, query } from './_generated/server'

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

export const getTwitchUserByUsername = query({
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

export const getLiveStreams = query({
  args: {
    usernames: v.array(v.string()),
    userId: v.optional(v.id('users')),
  },
  handler: async (ctx, args) => {
    if (args.usernames.length === 0) {
      return []
    }

    const clientId = process.env.TWITCH_CLIENT_ID
    if (!clientId) return []

    let accessToken: string | null = null

    if (args.userId) {
      const user = await ctx.db.get(args.userId)
      if (user?.accessToken) {
        accessToken = user.accessToken
      }
    }

    if (!accessToken) {
      accessToken = await getAppToken()
    }

    if (!accessToken) {
      return []
    }

    const response = await fetch(
      `https://api.twitch.tv/helix/streams?${args.usernames.map((u) => `user_login=${encodeURIComponent(u)}`).join('&')}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Client-Id': clientId,
        },
      },
    )

    if (!response.ok) {
      return { streams: [], needsRefresh: response.status === 401 }
    }

    const data = (await response.json()) as {
      data: Array<{ user_login: string }>
    }

    return {
      streams: data.data.map((stream) => stream.user_login.toLowerCase()),
      needsRefresh: false,
    }
  },
})

export const searchStreamers = query({
  args: {
    query: v.string(),
    userId: v.optional(v.id('users')),
  },
  handler: async (ctx, args) => {
    if (!args.query || args.query.length < 2) {
      return []
    }

    const clientId = process.env.TWITCH_CLIENT_ID
    if (!clientId) return []

    let accessToken: string | null = null

    if (args.userId) {
      const user = await ctx.db.get(args.userId)
      if (user?.accessToken) {
        accessToken = user.accessToken
      }
    }

    if (!accessToken) {
      accessToken = await getAppToken()
    }

    if (!accessToken) {
      return []
    }

    const response = await fetch(
      `https://api.twitch.tv/helix/search/channels?query=${encodeURIComponent(args.query)}&first=10`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Client-Id': clientId,
        },
      },
    )

    if (!response.ok) {
      return []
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

    return data.data.map((channel) => ({
      id: channel.id,
      login: channel.broadcaster_login,
      display_name: channel.display_name,
      profile_image_url: channel.thumbnail_url,
      is_live: channel.is_live,
    }))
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

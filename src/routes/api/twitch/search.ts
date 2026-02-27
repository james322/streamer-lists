import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'

// Simple in-memory rate limiter
const rateLimiter = new Map<string, { count: number; resetTime: number }>()
const RATE_LIMIT = 20 // requests per minute
const RATE_WINDOW = 60 * 1000 // 1 minute in milliseconds
const MAX_QUERY_LENGTH = 100 // Maximum query length

let cachedAppToken: { token: string; expiresAt: number } | null = null

function checkRateLimit(clientId: string): boolean {
  const now = Date.now()
  const clientData = rateLimiter.get(clientId)

  if (!clientData || now > clientData.resetTime) {
    // Reset or create new entry
    rateLimiter.set(clientId, {
      count: 1,
      resetTime: now + RATE_WINDOW,
    })
    return true
  }

  if (clientData.count >= RATE_LIMIT) {
    return false
  }

  clientData.count++
  return true
}

async function getTwitchAppToken(): Promise<string | null> {
  if (cachedAppToken && cachedAppToken.expiresAt > Date.now()) {
    return cachedAppToken.token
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
      grant_type: 'client_credentials',
    }),
  })

  if (!response.ok) return null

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

interface TwitchUser {
  id: string
  login: string
  display_name: string
  profile_image_url: string
}

async function searchUsers(
  query: string,
  accessToken: string,
): Promise<Array<TwitchUser>> {
  const clientId = process.env.TWITCH_CLIENT_ID
  if (!clientId) return []

  const response = await fetch(
    `https://api.twitch.tv/helix/search/channels?query=${encodeURIComponent(query)}&first=10`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Client-Id': clientId,
      },
    },
  )

  if (!response.ok) return []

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
  }))
}

export const Route = createFileRoute('/api/twitch/search')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        // Rate limiting
        const clientIp = request.headers.get('x-forwarded-for') || 'unknown'
        if (!checkRateLimit(clientIp)) {
          return json(
            { error: 'Rate limit exceeded. Please try again later.' },
            { status: 429 },
          )
        }

        const url = new URL(request.url)
        const query = url.searchParams.get('q')

        if (!query || query.length < 2) {
          return json({ users: [] })
        }

        // Input validation: limit query length
        if (query.length > MAX_QUERY_LENGTH) {
          return json(
            { error: `Query too long. Maximum length: ${MAX_QUERY_LENGTH}` },
            { status: 400 },
          )
        }

        // Input validation: sanitize query (allow alphanumeric, spaces, and hyphens)
        if (!/^[a-zA-Z0-9\s\-_]+$/.test(query)) {
          return json({ error: 'Invalid query format' }, { status: 400 })
        }

        try {
          const accessToken = await getTwitchAppToken()
          if (!accessToken) {
            return json(
              { error: 'Failed to get Twitch token' },
              { status: 500 },
            )
          }

          const users = await searchUsers(query, accessToken)
          return json({ users })
        } catch (error) {
          console.error('Twitch search error:', error)
          return json({ error: 'Failed to search users' }, { status: 500 })
        }
      },
    },
  },
})

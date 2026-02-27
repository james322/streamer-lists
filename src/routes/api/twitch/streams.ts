import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'

const MAX_USERNAMES = 100

let cachedAppToken: { token: string; expiresAt: number } | null = null

async function getTwitchAppToken(): Promise<string | null> {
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

async function checkStreams(
  usernames: Array<string>,
  accessToken: string,
): Promise<Array<string>> {
  const clientId = process.env.TWITCH_CLIENT_ID
  if (!clientId) return []

  const params = new URLSearchParams()
  for (const username of usernames) {
    params.append('user_login', username)
  }

  const response = await fetch(
    `https://api.twitch.tv/helix/streams?${params.toString()}`,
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
    data: Array<{ user_login: string }>
  }

  return data.data.map((stream) => stream.user_login.toLowerCase())
}

export const Route = createFileRoute('/api/twitch/streams')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const usernames = url.searchParams.get('usernames')

        if (!usernames) {
          return json({ error: 'Missing usernames parameter' }, { status: 400 })
        }

        const usernameList = usernames.split(',').filter(Boolean)

        if (usernameList.length > MAX_USERNAMES) {
          return json(
            { error: `Too many usernames. Maximum allowed: ${MAX_USERNAMES}` },
            { status: 400 },
          )
        }

        const invalidUsernames = usernameList.filter(
          (username) => !/^[a-zA-Z0-9_]{1,25}$/.test(username),
        )
        if (invalidUsernames.length > 0) {
          return json({ error: 'Invalid username format' }, { status: 400 })
        }

        if (usernameList.length === 0) {
          return json({ live: [] })
        }

        try {
          const accessToken = await getTwitchAppToken()
          if (!accessToken) {
            return json(
              { error: 'Failed to get Twitch token' },
              { status: 500 },
            )
          }

          const liveStreams = await checkStreams(usernameList, accessToken)
          return json({ live: liveStreams })
        } catch (error) {
          console.error('Twitch API error:', error)
          return json({ error: 'Failed to check streams' }, { status: 500 })
        }
      },
    },
  },
})

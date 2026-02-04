import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'

export const Route = createFileRoute('/api/twitch/search')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const query = url.searchParams.get('q')

        if (!query || query.length < 2) {
          return json({ users: [] })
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

async function getTwitchAppToken(): Promise<string | null> {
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

  const data = (await response.json()) as { access_token: string }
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

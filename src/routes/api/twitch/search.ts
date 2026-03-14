import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { api } from '../../../../convex/_generated/api'
import { fetchAuthAction } from '@/lib/auth-server'

const MAX_QUERY_LENGTH = 100

export const Route = createFileRoute('/api/twitch/search')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const query = url.searchParams.get('q')

        if (!query || query.length < 2) {
          return json({ users: [] })
        }

        if (query.length > MAX_QUERY_LENGTH) {
          return json(
            { error: `Query too long. Maximum length: ${MAX_QUERY_LENGTH}` },
            { status: 400 },
          )
        }

        if (!/^[a-zA-Z0-9\s\-_]+$/.test(query)) {
          return json({ error: 'Invalid query format' }, { status: 400 })
        }

        try {
          const accessToken = await fetchAuthAction(
            api.streamers.getTwitchAccessToken,
          )

          if (!accessToken) {
            return json({ error: 'Not authenticated' }, { status: 401 })
          }

          const clientId = process.env.TWITCH_CLIENT_ID
          if (!clientId) {
            return json(
              { error: 'Server configuration error' },
              { status: 500 },
            )
          }

          const response = await fetch(
            `https://api.twitch.tv/helix/search/channels?query=${encodeURIComponent(query)}&first=10`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
                'Client-Id': clientId,
              },
            },
          )

          if (!response.ok) {
            return json(
              { error: 'Failed to fetch from Twitch' },
              { status: 500 },
            )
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

          return json({
            users: data.data.map((channel) => ({
              id: channel.id,
              login: channel.broadcaster_login,
              display_name: channel.display_name,
              profile_image_url: channel.thumbnail_url,
              is_live: channel.is_live,
            })),
          })
        } catch (error) {
          console.error('Twitch API error:', error)
          return json({ error: 'Failed to search streamers' }, { status: 500 })
        }
      },
    },
  },
})

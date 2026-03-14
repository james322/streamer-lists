import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { api } from '../../../../convex/_generated/api'
import { fetchAuthAction } from '@/lib/auth-server'

export const Route = createFileRoute('/api/twitch/user')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const username = url.searchParams.get('username')

        if (!username) {
          return json({ error: 'Missing username parameter' }, { status: 400 })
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
            `https://api.twitch.tv/helix/users?login=${encodeURIComponent(username)}`,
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
              login: string
              display_name: string
            }>
          }

          if (data.data.length === 0) {
            return json({ error: 'User not found' }, { status: 404 })
          }

          return json({
            id: data.data[0].id,
            login: data.data[0].login,
            displayName: data.data[0].display_name,
          })
        } catch (error) {
          console.error('Twitch API error:', error)
          return json({ error: 'Failed to fetch user' }, { status: 500 })
        }
      },
    },
  },
})

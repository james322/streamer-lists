import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { api } from '../../../../convex/_generated/api'
import { fetchAuthAction } from '@/lib/auth-server'

const MAX_USERNAMES = 100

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

        if (usernameList.length === 0) {
          return json({ live: [] })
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

          const params = new URLSearchParams()
          for (const username of usernameList) {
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
            return json(
              { error: 'Failed to fetch from Twitch' },
              { status: 500 },
            )
          }

          const data = (await response.json()) as {
            data: Array<{ user_login: string }>
          }

          return json({
            live: data.data.map((stream) => stream.user_login.toLowerCase()),
          })
        } catch (error) {
          console.error('Twitch API error:', error)
          return json({ error: 'Failed to check streams' }, { status: 500 })
        }
      },
    },
  },
})

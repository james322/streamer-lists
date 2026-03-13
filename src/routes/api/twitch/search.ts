import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { authClient } from '@/lib/auth-client'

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
          const headers = Object.fromEntries(request.headers)
          const cookieHeader = request.headers.get('cookie') || ''

          // Get the session to check if user is authenticated
          const session = await authClient.getSession({
            fetchOptions: {
              headers: { ...headers, cookie: cookieHeader },
            },
          })

          if (!session.data) {
            return json({ error: 'Not authenticated' }, { status: 401 })
          }

          // Get accounts to find Twitch
          const accounts = await authClient.listAccounts({
            fetchOptions: {
              headers: { ...headers, cookie: cookieHeader },
            },
          })

          const twitchAccount = accounts.data?.find(
            (acc) => acc.providerId === 'twitch',
          )

          if (!twitchAccount?.accountId) {
            return json({ error: 'No Twitch account linked' }, { status: 401 })
          }

          // Use Better Auth's getAccessToken which auto-refreshes expired tokens
          const tokenResult = await authClient.getAccessToken({
            providerId: 'twitch',
            fetchOptions: {
              headers: { ...headers, cookie: cookieHeader },
            },
          })

          if (!tokenResult.data?.accessToken) {
            return json(
              { error: 'Failed to get Twitch access token' },
              { status: 500 },
            )
          }

          // Call Twitch API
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
                Authorization: `Bearer ${tokenResult.data.accessToken}`,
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

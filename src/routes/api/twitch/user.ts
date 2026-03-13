import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { authClient } from '@/lib/auth-client'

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
            `https://api.twitch.tv/helix/users?login=${encodeURIComponent(username)}`,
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

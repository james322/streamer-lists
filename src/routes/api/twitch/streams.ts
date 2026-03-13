import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { authClient } from '@/lib/auth-client'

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
              {
                error: 'Failed to get Twitch access token',
                token: tokenResult,
                session: session.data,
              },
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

          const params = new URLSearchParams()
          for (const username of usernameList) {
            params.append('user_login', username)
          }

          const response = await fetch(
            `https://api.twitch.tv/helix/streams?${params.toString()}`,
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

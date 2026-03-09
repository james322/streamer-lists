import { useEffect, useState } from 'react'
import { authClient } from '@/lib/auth-client'

export function useTwitchAccount() {
  const [twitchAccountId, setTwitchAccountId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchTwitchAccount = async () => {
      const { data: session } = await authClient.getSession()
      if (session?.user) {
        try {
          const accounts = await authClient.listAccounts()
          const twitchAccount = accounts.data?.find(
            (acc) => acc.providerId === 'twitch',
          )
          if (twitchAccount?.accountId) {
            setTwitchAccountId(twitchAccount.accountId)
          }
        } catch (error) {
          console.error('Failed to fetch accounts:', error)
        }
      }
      setIsLoading(false)
    }

    fetchTwitchAccount()
  }, [])

  return {
    twitchAccountId,
    isLoading,
  }
}

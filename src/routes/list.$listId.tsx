import { useEffect, useRef, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery } from 'convex/react'
import { ArrowLeft, ChevronDown, ChevronUp, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'
import { useTwitchAccount } from '@/hooks/use-twitch-account'

export const Route = createFileRoute('/list/$listId')({
  component: ListDetailPage,
  head: () => ({
    meta: [
      {
        title: 'View List',
      },
    ],
  }),
})

interface TwitchUser {
  id: string
  login: string
  display_name: string
  profile_image_url: string
}

function ListDetailPage() {
  const { listId } = Route.useParams()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Array<TwitchUser>>([])
  const [searchError, setSearchError] = useState<string | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const { twitchAccountId } = useTwitchAccount()

  const user = useQuery(
    api.users.getUserByTwitchId,
    twitchAccountId ? { twitchId: twitchAccountId } : 'skip',
  )

  const list = useQuery(api.lists.getList, {
    listId: listId as Id<'lists'>,
    userId: user?._id,
  })

  const streamers = useQuery(api.streamers.getListStreamers, {
    listId: listId as Id<'lists'>,
  })

  // Debounce and execute search using API route
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([])
      setSearchError(null)
      return
    }

    const timer = setTimeout(async () => {
      setIsSearching(true)
      setSearchError(null)
      try {
        const response = await fetch(
          `/api/twitch/search?q=${encodeURIComponent(searchQuery)}`,
          { credentials: 'include' },
        )

        if (!response.ok) {
          if (response.status === 401) {
            setSearchError('Please sign in to search for streamers')
          } else {
            setSearchError('Failed to search streamers')
          }
          setSearchResults([])
          return
        }

        const data = (await response.json()) as { users: Array<TwitchUser> }
        setSearchResults(data.users)
        setShowResults(true)
      } catch {
        setSearchError('Failed to search streamers')
        setSearchResults([])
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const addStreamer = useMutation(api.streamers.addStreamer)
  const removeStreamer = useMutation(api.streamers.removeStreamer)
  const reorderStreamers = useMutation(api.streamers.reorderStreamers)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowResults(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelectStreamer = async (twitchUser: TwitchUser) => {
    if (!user) return
    try {
      await addStreamer({
        listId: listId as Id<'lists'>,
        userId: user._id,
        twitchUsername: twitchUser.login,
        twitchId: twitchUser.id,
        displayName: twitchUser.display_name,
      })
      setSearchQuery('')
      setSearchResults([])
      setShowResults(false)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to add streamer',
      )
    }
  }

  const handleRemoveStreamer = async (streamerId: Id<'listStreamers'>) => {
    if (!user) return
    await removeStreamer({ streamerId, userId: user._id })
  }

  const handleMoveUp = async (index: number) => {
    if (index === 0 || !streamers || !user) return
    const newOrder = [...streamers]
    const temp = newOrder[index - 1]
    newOrder[index - 1] = newOrder[index]
    newOrder[index] = temp
    await reorderStreamers({
      listId: listId as Id<'lists'>,
      userId: user._id,
      streamerIds: newOrder.map((s) => s._id),
    })
  }

  const handleMoveDown = async (index: number) => {
    if (!streamers || index === streamers.length - 1 || !user) return
    const newOrder = [...streamers]
    const temp = newOrder[index + 1]
    newOrder[index + 1] = newOrder[index]
    newOrder[index] = temp
    await reorderStreamers({
      listId: listId as Id<'lists'>,
      userId: user._id,
      streamerIds: newOrder.map((s) => s._id),
    })
  }

  if (list === undefined || streamers === undefined) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
      </div>
    )
  }

  if (list === null) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <p className="text-neutral-500">List not found</p>
        <Link to="/lists" className="text-purple-500 hover:underline">
          Back to lists
        </Link>
      </div>
    )
  }

  const existingUsernames = new Set(
    streamers.map((s) => s.twitchUsername.toLowerCase()),
  )

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Link
        to="/lists"
        className="inline-flex items-center gap-2 text-neutral-500 hover:text-neutral-700 mb-4"
      >
        <ArrowLeft size={18} />
        Back to lists
      </Link>

      <h1 className="text-2xl font-bold mb-6">{list.name}</h1>

      <div ref={searchRef} className="relative mb-8">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setSearchError(null)
            }}
            onFocus={() => searchResults.length > 0 && setShowResults(true)}
            placeholder="Search for a streamer..."
            className="w-full pl-10 pr-4 py-2 rounded border border-neutral-300 dark:border-neutral-700 bg-transparent focus:outline-none focus:border-purple-500"
          />
          {isSearching && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-purple-200 border-t-purple-600" />
            </div>
          )}
        </div>

        {showResults && searchResults.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-700 rounded-lg shadow-lg max-h-80 overflow-y-auto">
            {searchResults.map((twitchUser) => {
              const alreadyAdded = existingUsernames.has(
                twitchUser.login.toLowerCase(),
              )
              return (
                <button
                  key={twitchUser.id}
                  onClick={() =>
                    !alreadyAdded && handleSelectStreamer(twitchUser)
                  }
                  disabled={alreadyAdded}
                  className={`w-full flex items-center gap-3 p-3 text-left transition-colors ${
                    alreadyAdded
                      ? 'opacity-50 cursor-not-allowed bg-neutral-50 dark:bg-neutral-800'
                      : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <img
                    src={twitchUser.profile_image_url}
                    alt=""
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">
                      {twitchUser.display_name}
                    </p>
                    <p className="text-sm text-neutral-500 truncate">
                      {twitchUser.login}
                    </p>
                  </div>
                  {alreadyAdded && (
                    <span className="text-xs text-neutral-400">Added</span>
                  )}
                </button>
              )
            })}
          </div>
        )}

        {showResults &&
          searchQuery.length >= 2 &&
          !isSearching &&
          searchResults.length === 0 &&
          !searchError && (
            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-900 border border-neutral-200 dark:border-neutral-700 rounded-lg shadow-lg p-4 text-center text-neutral-500">
              No streamers found
            </div>
          )}

        {searchError && (
          <div className="absolute z-10 w-full mt-1 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg shadow-lg p-4 text-center text-red-600 dark:text-red-400">
            {searchError}
          </div>
        )}
      </div>

      {streamers.length === 0 ? (
        <div className="text-center py-12 text-neutral-500">
          <p>No streamers in this list yet.</p>
          <p className="text-sm mt-2">
            Search for streamers above to add them!
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {streamers.map((streamer, index) => (
            <div
              key={streamer._id}
              className="flex items-center gap-3 p-3 rounded-lg border border-neutral-200 dark:border-neutral-800"
            >
              <div className="flex flex-col">
                <button
                  onClick={() => handleMoveUp(index)}
                  disabled={index === 0}
                  className="p-0.5 text-neutral-400 hover:text-neutral-600 disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Move up"
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  onClick={() => handleMoveDown(index)}
                  disabled={index === streamers.length - 1}
                  className="p-0.5 text-neutral-400 hover:text-neutral-600 disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Move down"
                >
                  <ChevronDown size={16} />
                </button>
              </div>

              <span className="text-sm text-neutral-400 w-6">{index + 1}</span>

              <Link
                to="/watch/$listId"
                params={{ listId }}
                search={{ streamer: streamer.twitchUsername }}
                className="flex-1 font-medium text-purple-500 hover:underline"
              >
                {streamer.displayName || streamer.twitchUsername}
              </Link>

              <button
                onClick={() => handleRemoveStreamer(streamer._id)}
                className="p-2 text-neutral-400 hover:text-red-500 transition-colors"
                title="Remove"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {streamers.length > 0 && (
        <div className="mt-8">
          <Link
            to="/watch/$listId"
            params={{ listId }}
            search={{ streamer: undefined }}
            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded transition-colors"
          >
            Watch List
          </Link>
        </div>
      )}
    </div>
  )
}

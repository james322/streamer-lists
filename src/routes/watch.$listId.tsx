import { useCallback, useEffect, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQuery } from 'convex/react'
import { ArrowLeft, ChevronDown, Circle, Settings } from 'lucide-react'

import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'
import { cn } from '@/lib/utils'
import { useTwitchAccount } from '@/hooks/use-twitch-account'
import { useTwitchEmbed } from '@/hooks/use-twitch-embed'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { StreamerSidebarLayout } from '@/components/streamer-sidebar'
import { Switch } from '@/components/ui/switch'

export const Route = createFileRoute('/watch/$listId')({
  component: WatchPage,
  validateSearch: (search: Record<string, unknown>) => ({
    streamer: (search.streamer as string) || undefined,
  }),
  head: () => ({
    meta: [
      {
        title: 'Watch List',
      },
    ],
  }),
})

type StreamStatus = Record<string, boolean>

function WatchPage() {
  const { listId } = Route.useParams()
  const { streamer: streamerParam } = Route.useSearch()
  const navigate = useNavigate()
  const { twitchAccountId } = useTwitchAccount()
  const [streamStatus, setStreamStatus] = useState<StreamStatus>({})
  const [isPolling, setIsPolling] = useState(false)
  const [chatError, setChatError] = useState(false)
  const [chatRetryCount, setChatRetryCount] = useState(0)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [alwaysViewFirst, setAlwaysViewFirst] = useState(false)

  const streamers = useQuery(api.streamers.getListStreamers, {
    listId: listId as Id<'lists'>,
  })

  const user = useQuery(
    api.users.getUserByTwitchId,
    twitchAccountId ? { twitchId: twitchAccountId } : 'skip',
  )

  const list = useQuery(api.lists.getList, {
    listId: listId as Id<'lists'>,
    userId: user?._id,
  })

  const allLists = useQuery(
    api.lists.getUserLists,
    user ? { userId: user._id } : 'skip',
  )

  const selectedStreamer = streamerParam || null

  const { containerRef: videoContainerRef } = useTwitchEmbed({
    channel: selectedStreamer,
  })

  const setSelectedStreamer = (username: string) => {
    navigate({
      to: '/watch/$listId',
      params: { listId },
      search: { streamer: username },
      replace: true,
    })
  }

  const checkStreamStatus = useCallback(async (usernames: Array<string>) => {
    if (usernames.length === 0) return {}

    try {
      const response = await fetch(
        `/api/twitch/streams?usernames=${usernames.join(',')}`,
        { credentials: 'include' },
      )

      if (!response.ok) {
        console.error('Error checking stream status:', response.status)
        return {}
      }

      const data = (await response.json()) as { live: Array<string> }
      const status: StreamStatus = {}
      for (const username of usernames) {
        status[username.toLowerCase()] = data.live.includes(
          username.toLowerCase(),
        )
      }
      return status
    } catch (error) {
      console.error('Error checking stream status:', error)
      return {}
    }
  }, [])

  useEffect(() => {
    if (!streamers || streamers.length === 0) return

    const usernames = streamers.map((s) => s.twitchUsername)

    const poll = async () => {
      setIsPolling(true)
      const status = await checkStreamStatus(usernames)
      setStreamStatus(status)
      setIsPolling(false)
    }

    poll()
    const interval = setInterval(poll, 30000)

    return () => clearInterval(interval)
  }, [streamers, checkStreamStatus])

  useEffect(() => {
    if (!streamers || streamers.length === 0) return

    if (!selectedStreamer) {
      const firstLive = streamers.find(
        (s) => streamStatus[s.twitchUsername.toLowerCase()],
      )
      if (firstLive) {
        setSelectedStreamer(firstLive.twitchUsername)
      } else if (streamers[0]) {
        setSelectedStreamer(streamers[0].twitchUsername)
      }
    }
  }, [streamers, streamStatus, selectedStreamer])

  const handleStreamerSwitch = useCallback(
    (username: string) => {
      if (username.toLowerCase() === selectedStreamer?.toLowerCase()) return
      setSelectedStreamer(username)
    },
    [selectedStreamer, setSelectedStreamer],
  )

  useEffect(() => {
    if (!streamers || streamers.length === 0 || !alwaysViewFirst) return

    const firstLive = streamers.find(
      (s) => streamStatus[s.twitchUsername.toLowerCase()],
    )
    if (firstLive) {
      handleStreamerSwitch(firstLive.twitchUsername)
    }
  }, [streamStatus, alwaysViewFirst, streamers, handleStreamerSwitch])

  useEffect(() => {
    if (!selectedStreamer || !streamers || alwaysViewFirst) return

    const isCurrentLive = streamStatus[selectedStreamer.toLowerCase()]
    if (isCurrentLive === false) {
      const nextLive = streamers.find(
        (s) =>
          s.twitchUsername.toLowerCase() !== selectedStreamer.toLowerCase() &&
          streamStatus[s.twitchUsername.toLowerCase()],
      )
      if (nextLive) {
        setSelectedStreamer(nextLive.twitchUsername)
      }
    }
  }, [streamStatus, selectedStreamer, streamers, alwaysViewFirst])

  useEffect(() => {
    if (selectedStreamer && list) {
      const streamer = streamers?.find(
        (s) =>
          s.twitchUsername.toLowerCase() === selectedStreamer.toLowerCase(),
      )
      const displayName = streamer?.displayName || selectedStreamer
      document.title = `${displayName} - ${list.name}`
    } else if (list) {
      document.title = list.name
    }

    return () => {
      document.title = 'Streamer Lists'
    }
  }, [selectedStreamer, list, streamers])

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

  if (streamers.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Link
          to="/list/$listId"
          params={{ listId }}
          className="inline-flex items-center gap-2 text-neutral-500 hover:text-neutral-700 mb-4"
        >
          <ArrowLeft size={18} />
          Back to list
        </Link>
        <p className="text-neutral-500">No streamers in this list.</p>
      </div>
    )
  }

  const mainContent = (
    <div className="flex-1 flex flex-col lg:flex-row bg-black">
      <div className="flex-1 min-h-[300px] lg:min-h-0 relative">
        {selectedStreamer ? (
          <div
            ref={videoContainerRef}
            className="w-full h-full absolute inset-0"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-neutral-500">
            Select a streamer to watch
          </div>
        )}
      </div>

      {selectedStreamer && (
        <div className="w-full lg:w-96 h-[400px] lg:h-full border-t lg:border-t-0 lg:border-l border-gray-800">
          <iframe
            key={`chat-${selectedStreamer}-${chatRetryCount}`}
            src={`https://www.twitch.tv/embed/${selectedStreamer}/chat?parent=${import.meta.env.VITE_TWITCH_PARENT}&darkpopout`}
            frameBorder="0"
            scrolling="no"
            className="w-full h-full"
            title={`${selectedStreamer} chat`}
            onLoad={() => {
              setChatError(false)
            }}
            onError={() => {
              console.error('Chat failed to load, retrying...')
              if (chatRetryCount < 3) {
                setChatRetryCount((c) => c + 1)
              } else {
                setChatError(true)
              }
            }}
          />
          {chatError && (
            <div className="absolute inset-0 flex items-center justify-center bg-neutral-900 text-neutral-400">
              <p>Chat unavailable</p>
            </div>
          )}
        </div>
      )}
    </div>
  )

  const sidebarContent = (
    <>
      <div className="px-4 py-3">
        {user?._id === list.userId ? (
          <Combobox
            value={list}
            onValueChange={(selectedList) => {
              if (selectedList) {
                navigate({
                  to: '/watch/$listId',
                  params: { listId: selectedList._id },
                  search: { streamer: undefined },
                })
              }
            }}
            items={allLists ?? []}
            isItemEqualToValue={(item, value) => item._id === value._id}
            itemToStringLabel={(item) => item.name}
          >
            <ComboboxInput placeholder="Search lists..." className="w-full" />
            <ComboboxContent>
              <ComboboxEmpty>No lists found.</ComboboxEmpty>
              <ComboboxList>
                {(item) => (
                  <ComboboxItem key={item._id} value={item}>
                    {item.name}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        ) : (
          <div className="font-medium text-lg">{list.name}</div>
        )}

        {user?._id === list.userId && (
          <div className="flex items-center justify-end mt-2">
            <Link
              to="/list/$listId"
              params={{ listId }}
              className="text-muted-foreground hover:text-foreground text-sm"
            >
              Edit list
            </Link>
          </div>
        )}

        {streamers.length > 1 && (
          <div className="flex items-center justify-end mt-2">
            <Link
              to="/multilist/$listId"
              params={{ listId }}
              search={{ saved: false }}
              className="text-muted-foreground hover:text-foreground text-sm"
            >
              Watch in multi-view
            </Link>
          </div>
        )}
      </div>

      <SidebarGroup>
        <SidebarGroupLabel className="flex items-center justify-between">
          <span>Streamers</span>
          {isPolling && (
            <span className="text-xs text-muted-foreground">
              Checking status...
            </span>
          )}
        </SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {streamers.map((streamer) => {
              const isLive = streamStatus[streamer.twitchUsername.toLowerCase()]
              const isSelected =
                selectedStreamer?.toLowerCase() ===
                streamer.twitchUsername.toLowerCase()

              return (
                <SidebarMenuItem
                  key={streamer._id}
                  className={
                    isSelected
                      ? 'py-4 bg-sidebar-accent rounded'
                      : 'py-4 hover:bg-sidebar-accent hover:rounded'
                  }
                >
                  <SidebarMenuButton
                    onClick={() => setSelectedStreamer(streamer.twitchUsername)}
                    isActive={isSelected}
                  >
                    <span>
                      <Circle
                        className={cn([
                          isLive
                            ? 'text-red-500 fill-red-500'
                            : 'text-muted-foreground fill-muted-foreground',
                          'size-2',
                        ])}
                      />
                    </span>
                    <div className="flex-1 min-w-0 text-left">
                      <p className="font-medium truncate">
                        {streamer.displayName || streamer.twitchUsername}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {isLive ? 'Live' : 'Offline'}
                      </p>
                    </div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      <div className="px-4 py-2 border-t">
        <button
          onClick={() => setSettingsOpen(!settingsOpen)}
          className="flex items-center justify-between w-full text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <span className="flex items-center gap-2">
            <Settings size={16} />
            Settings
          </span>
          <ChevronDown
            size={16}
            className={cn('transition-transform', settingsOpen && 'rotate-180')}
          />
        </button>
        {settingsOpen && (
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm">Always view 1st in list</span>
            <Switch
              checked={alwaysViewFirst}
              onCheckedChange={setAlwaysViewFirst}
            />
          </div>
        )}
      </div>
    </>
  )

  return (
    <StreamerSidebarLayout
      mainContent={mainContent}
      sidebarContent={sidebarContent}
    />
  )
}

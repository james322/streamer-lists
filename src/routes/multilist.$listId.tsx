import { useEffect, useState } from 'react'
import { Link, createFileRoute, useSearch } from '@tanstack/react-router'
import {
  AuthLoading,
  Authenticated,
  Unauthenticated,
  useQuery,
} from 'convex/react'
import { toast } from 'sonner'
import { ArrowLeft, LayoutGrid, Users } from 'lucide-react'

import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'
import { useTwitchAccount } from '@/hooks/use-twitch-account'
import { Switch } from '@/components/ui/switch'
import { TwitchPlayer } from '@/components/twitch-player'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { StreamerSidebarLayout } from '@/components/streamer-sidebar'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'

export const Route = createFileRoute('/multilist/$listId')({
  component: MultiStreamPage,
  validateSearch: (search: Record<string, unknown>) => ({
    saved: search.saved === true,
  }),
  head: () => ({
    meta: [
      {
        title: 'Multi Stream',
      },
    ],
  }),
})

function AuthenticatedMultiStreamContent() {
  const { listId } = Route.useParams()
  const { saved } = useSearch({ from: '/multilist/$listId' })
  const { twitchAccountId } = useTwitchAccount()
  const [visibleStreamers, setVisibleStreamers] = useState<Set<string>>(
    new Set(),
  )
  const [selectedChatStreamer, setSelectedChatStreamer] = useState<
    string | null
  >(null)

  // Show toast when arriving from save action
  useEffect(() => {
    if (saved) {
      toast.success('Streamers saved successfully!')
    }
  }, [saved])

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

  // Track which streamers are visible

  // Initialize all streamers as visible when data loads
  useEffect(() => {
    if (streamers) {
      setVisibleStreamers(new Set(streamers.map((s) => s.twitchUsername)))
    }
  }, [streamers])

  // Update page title when list is loaded
  useEffect(() => {
    if (list) {
      document.title = `${list.name} - Multi Stream`
    }

    return () => {
      document.title = 'Streamer Lists'
    }
  }, [list])

  // Toggle streamer visibility
  const toggleStreamer = (username: string) => {
    setVisibleStreamers((prev) => {
      const next = new Set(prev)
      if (next.has(username)) {
        next.delete(username)
      } else {
        next.add(username)
      }
      return next
    })
  }

  // Toggle all streamers
  const toggleAll = () => {
    if (!streamers) return
    if (visibleStreamers.size === streamers.length) {
      // Hide all
      setVisibleStreamers(new Set())
    } else {
      // Show all
      setVisibleStreamers(new Set(streamers.map((s) => s.twitchUsername)))
    }
  }

  // Initialize selected chat streamer
  useEffect(() => {
    if (streamers && streamers.length > 0 && !selectedChatStreamer) {
      const visible = streamers.filter((s) =>
        visibleStreamers.has(s.twitchUsername),
      )
      if (visible.length > 0) {
        setSelectedChatStreamer(visible[0].twitchUsername)
      }
    }
  }, [streamers, visibleStreamers, selectedChatStreamer])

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

  const activeStreamers = streamers.filter((s) =>
    visibleStreamers.has(s.twitchUsername),
  )

  // Calculate grid columns based on number of active streams
  const getGridCols = (count: number) => {
    if (count === 0) return 'grid-cols-1'
    if (count === 1) return 'grid-cols-1'
    if (count === 2) return 'grid-cols-2'
    if (count <= 4) return 'grid-cols-2'
    if (count <= 6) return 'grid-cols-3'
    if (count <= 9) return 'grid-cols-3'
    return 'grid-cols-4'
  }

  const mainContent = (
    <div className="flex-1 flex bg-black overflow-hidden">
      <div className="flex-1 overflow-auto">
        {activeStreamers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-neutral-500">
            <LayoutGrid className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-xl mb-2">No streams selected</p>
            <p className="text-sm">
              Toggle streamers in the sidebar to view them
            </p>
          </div>
        ) : (
          <div
            className={`grid ${getGridCols(activeStreamers.length)} gap-1 h-full auto-rows-fr`}
          >
            {activeStreamers.map((streamer) => (
              <div
                key={streamer._id}
                className="relative bg-black min-h-[200px]"
              >
                <TwitchPlayer
                  channel={streamer.twitchUsername}
                  muted={true}
                  className="w-full h-full"
                />
                {/* Streamer name overlay */}
                <div className="absolute top-2 left-2 bg-black/70 px-2 py-1 rounded text-white text-sm font-medium">
                  {streamer.displayName || streamer.twitchUsername}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {activeStreamers.length > 0 && (
        <div className="w-full lg:w-80 h-[300px] lg:h-full border-t lg:border-t-0 lg:border-l border-gray-800 flex flex-col">
          <div className="px-3 py-2 border-b border-gray-800 bg-neutral-900">
            <Combobox
              value={
                activeStreamers.find(
                  (s) => s.twitchUsername === selectedChatStreamer,
                ) || null
              }
              onValueChange={(streamer) => {
                if (streamer) {
                  setSelectedChatStreamer(streamer.twitchUsername)
                }
              }}
              items={activeStreamers}
              isItemEqualToValue={(item, value) =>
                item.twitchUsername === value.twitchUsername
              }
              itemToStringLabel={(item) =>
                item.displayName || item.twitchUsername
              }
            >
              <ComboboxInput placeholder="Select chat..." className="w-full" />
              <ComboboxContent>
                <ComboboxEmpty>No streamers.</ComboboxEmpty>
                <ComboboxList>
                  {(item) => (
                    <ComboboxItem key={item._id} value={item}>
                      {item.displayName || item.twitchUsername}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>
          {selectedChatStreamer && (
            <iframe
              src={`https://www.twitch.tv/embed/${selectedChatStreamer}/chat?parent=${import.meta.env.VITE_TWITCH_PARENT}&darkpopout`}
              frameBorder="0"
              scrolling="no"
              className="flex-1 w-full"
              title={`${selectedChatStreamer} chat`}
            />
          )}
        </div>
      )}
    </div>
  )

  const sidebarContent = (
    <>
      <div className="px-4 py-3 border-b">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-lg">{list.name}</h2>
          <span className="text-sm text-muted-foreground">
            {activeStreamers.length}/{streamers.length}
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={toggleAll}
          className="w-full"
        >
          {visibleStreamers.size === streamers.length ? 'Hide All' : 'Show All'}
        </Button>
      </div>

      <SidebarGroup>
        <SidebarGroupLabel className="flex items-center gap-2">
          <Users className="w-4 h-4" />
          Streamers
        </SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {streamers.map((streamer) => {
              const isVisible = visibleStreamers.has(streamer.twitchUsername)

              return (
                <SidebarMenuItem key={streamer._id}>
                  <SidebarMenuButton
                    onClick={() => toggleStreamer(streamer.twitchUsername)}
                    isActive={isVisible}
                    className="flex items-center gap-3"
                  >
                    <Switch
                      checked={isVisible}
                      onCheckedChange={() =>
                        toggleStreamer(streamer.twitchUsername)
                      }
                      onClick={(e: React.MouseEvent) => e.stopPropagation()}
                    />
                    <div className="flex-1 min-w-0 text-left">
                      <p className="font-medium truncate">
                        {streamer.displayName || streamer.twitchUsername}
                      </p>
                    </div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      {user?._id === list.userId && (
        <div className="px-4 py-3 border-t mt-auto">
          <Link
            to="/list/$listId"
            params={{ listId }}
            className="text-muted-foreground hover:text-foreground text-sm"
          >
            Edit List
          </Link>
        </div>
      )}
    </>
  )

  return (
    <StreamerSidebarLayout
      mainContent={mainContent}
      sidebarContent={sidebarContent}
    />
  )
}

function MultiStreamPage() {
  return (
    <>
      <AuthLoading>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
        </div>
      </AuthLoading>
      <Unauthenticated>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-neutral-500">Sign in to view multi-stream</p>
          <Link
            to="/login"
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded transition-colors"
          >
            Sign in with Twitch
          </Link>
        </div>
      </Unauthenticated>
      <Authenticated>
        <AuthenticatedMultiStreamContent />
      </Authenticated>
    </>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import {
  AuthLoading,
  Authenticated,
  Unauthenticated,
  useQuery,
} from 'convex/react'
import { LayoutGrid, Users } from 'lucide-react'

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

export const Route = createFileRoute('/groups/$groupId')({
  component: GroupViewPage,
  head: () => ({
    meta: [{ title: 'Group View' }],
  }),
})

type StreamerWithList = {
  _id: Id<'listStreamers'>
  twitchUsername: string
  displayName: string | undefined
  listId: Id<'lists'>
  listName: string
}

function AuthenticatedGroupViewContent() {
  const { groupId } = Route.useParams()
  const { twitchAccountId } = useTwitchAccount()
  const [visibleStreamers, setVisibleStreamers] = useState<Set<string>>(
    new Set(),
  )
  const [selectedChatStreamer, setSelectedChatStreamer] = useState<
    string | null
  >(null)
  const initializedRef = useRef(false)

  const user = useQuery(
    api.users.getUserByTwitchId,
    twitchAccountId ? { twitchId: twitchAccountId } : 'skip',
  )

  const group = useQuery(api.groups.getGroup, {
    groupId: groupId as Id<'groups'>,
    userId: user?._id,
  })

  const lists = useQuery(
    api.lists.getUserLists,
    user ? { userId: user._id } : 'skip',
  )

  const allStreamers = useQuery(
    api.streamers.getAllUserStreamers,
    user ? { userId: user._id } : 'skip',
  )

  const selectedLists =
    lists?.filter((list) => group?.listIds.includes(list._id)) ?? []

  const streamers: Array<StreamerWithList> =
    allStreamers
      ?.filter((s) => group?.listIds.includes(s.listId))
      .map((s) => ({
        _id: s._id,
        twitchUsername: s.twitchUsername,
        displayName: s.displayName,
        listId: s.listId,
        listName: lists?.find((l) => l._id === s.listId)?.name ?? '',
      })) ?? []

  useEffect(() => {
    if (allStreamers && group && !initializedRef.current) {
      const groupStreamers = allStreamers.filter((s) =>
        group.listIds.includes(s.listId),
      )
      if (groupStreamers.length > 0) {
        setVisibleStreamers(
          new Set(groupStreamers.map((s) => s.twitchUsername)),
        )
        initializedRef.current = true
      }
    }
  }, [allStreamers, group])

  useEffect(() => {
    if (group) {
      document.title = `${group.name} - Group View`
    }
    return () => {
      document.title = 'Streamer Lists'
    }
  }, [group])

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

  const toggleAll = () => {
    if (streamers.length === 0) return
    if (visibleStreamers.size === streamers.length) {
      setVisibleStreamers(new Set())
    } else {
      setVisibleStreamers(new Set(streamers.map((s) => s.twitchUsername)))
    }
  }

  const activeStreamers = streamers.filter((s) =>
    visibleStreamers.has(s.twitchUsername),
  )

  useEffect(() => {
    if (activeStreamers.length > 0 && !selectedChatStreamer) {
      setSelectedChatStreamer(activeStreamers[0].twitchUsername)
    }
  }, [activeStreamers, selectedChatStreamer])

  const getGridCols = (count: number) => {
    if (count === 0) return 'grid-cols-1'
    if (count === 1) return 'grid-cols-1'
    if (count === 2) return 'grid-cols-2'
    if (count <= 4) return 'grid-cols-2'
    if (count <= 6) return 'grid-cols-3'
    if (count <= 9) return 'grid-cols-3'
    return 'grid-cols-4'
  }

  if (
    group === undefined ||
    lists === undefined ||
    allStreamers === undefined
  ) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
      </div>
    )
  }

  if (group === null) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-neutral-500">
        <LayoutGrid className="w-16 h-16 mb-4 opacity-50" />
        <p className="text-xl mb-2">Group not found</p>
        <p className="text-sm mb-4">
          This group may be private or does not exist
        </p>
        <Link to="/groups" className="text-purple-500 hover:underline">
          Back to Groups
        </Link>
      </div>
    )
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
                <div className="absolute top-2 left-2 bg-black/70 px-2 py-1 rounded text-white text-sm font-medium">
                  {streamer.displayName || streamer.twitchUsername}
                  <span className="text-neutral-400 ml-2 text-xs">
                    ({streamer.listName})
                  </span>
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
        <h2 className="font-semibold text-lg mb-2">{group.name}</h2>
        <p className="text-sm text-muted-foreground mb-3">
          {selectedLists.length} lists · {streamers.length} streamers
        </p>
        <Link
          to="/groups"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to Groups
        </Link>
      </div>

      {streamers.length > 0 && (
        <>
          <div className="px-4 py-3 border-b">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">
                {activeStreamers.length}/{streamers.length} streams
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleAll}
              className="w-full"
            >
              {visibleStreamers.size === streamers.length
                ? 'Hide All'
                : 'Show All'}
            </Button>
          </div>

          {selectedLists.map((list) => {
            const listStreamers = streamers.filter((s) => s.listId === list._id)
            if (listStreamers.length === 0) return null

            return (
              <SidebarGroup key={list._id}>
                <SidebarGroupLabel className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  {list.name}
                  <span className="text-xs text-muted-foreground ml-auto">
                    {
                      listStreamers.filter((s) =>
                        visibleStreamers.has(s.twitchUsername),
                      ).length
                    }
                    /{listStreamers.length}
                  </span>
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {listStreamers.map((streamer) => {
                      const isVisible = visibleStreamers.has(
                        streamer.twitchUsername,
                      )

                      return (
                        <SidebarMenuItem key={streamer._id}>
                          <SidebarMenuButton
                            onClick={() =>
                              toggleStreamer(streamer.twitchUsername)
                            }
                            isActive={isVisible}
                            className="flex items-center gap-3"
                          >
                            <Switch
                              checked={isVisible}
                              onCheckedChange={() =>
                                toggleStreamer(streamer.twitchUsername)
                              }
                              onClick={(e: React.MouseEvent) =>
                                e.stopPropagation()
                              }
                            />
                            <div className="flex-1 min-w-0 text-left">
                              <p className="font-medium truncate">
                                {streamer.displayName ||
                                  streamer.twitchUsername}
                              </p>
                            </div>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )
          })}
        </>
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

function GroupViewPage() {
  return (
    <>
      <AuthLoading>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
        </div>
      </AuthLoading>
      <Unauthenticated>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-neutral-500">Sign in to view groups</p>
          <Link
            to="/login"
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded transition-colors"
          >
            Sign in with Twitch
          </Link>
        </div>
      </Unauthenticated>
      <Authenticated>
        <AuthenticatedGroupViewContent />
      </Authenticated>
    </>
  )
}

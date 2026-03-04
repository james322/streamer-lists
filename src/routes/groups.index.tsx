import { useEffect, useRef, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import {
  AuthLoading,
  Authenticated,
  Unauthenticated,
  useMutation,
  useQuery,
} from 'convex/react'
import {
  ArrowLeftFromLine,
  ArrowRightFromLine,
  LayoutGrid,
  Save,
  Trash2,
  Users,
} from 'lucide-react'

import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'
import { useTwitchAccount } from '@/hooks/use-twitch-account'
import { Switch } from '@/components/ui/switch'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from '@/components/ui/combobox'

export const Route = createFileRoute('/groups/')({
  component: GroupsPage,
  head: () => ({
    meta: [{ title: 'Groups' }],
  }),
})

function SidebarToggle() {
  const { toggleSidebar, open } = useSidebar()

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSidebar}
      className="shrink-0"
    >
      {open ? (
        <ArrowRightFromLine className="size-4" />
      ) : (
        <ArrowLeftFromLine className="size-4" />
      )}
    </Button>
  )
}

type StreamerWithList = {
  _id: Id<'listStreamers'>
  twitchUsername: string
  displayName: string | undefined
  listId: Id<'lists'>
  listName: string
}

function AuthenticatedGroupsContent() {
  const { twitchAccountId } = useTwitchAccount()
  const [selectedListIds, setSelectedListIds] = useState<Array<Id<'lists'>>>([])
  const [visibleStreamers, setVisibleStreamers] = useState<Set<string>>(
    new Set(),
  )
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [groupName, setGroupName] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const user = useQuery(
    api.users.getUserByTwitchId,
    twitchAccountId ? { twitchId: twitchAccountId } : 'skip',
  )

  const lists = useQuery(
    api.lists.getUserLists,
    user ? { userId: user._id } : 'skip',
  )

  const allStreamers = useQuery(
    api.streamers.getAllUserStreamers,
    user ? { userId: user._id } : 'skip',
  )

  const savedGroups = useQuery(
    api.groups.getUserGroups,
    user ? { userId: user._id } : 'skip',
  )

  const createGroup = useMutation(api.groups.createGroup)
  const deleteGroup = useMutation(api.groups.deleteGroup)

  const selectedLists =
    lists?.filter((list) => selectedListIds.includes(list._id)) ?? []

  const streamers: Array<StreamerWithList> =
    allStreamers
      ?.filter((s) => selectedListIds.includes(s.listId))
      .map((s) => ({
        _id: s._id,
        twitchUsername: s.twitchUsername,
        displayName: s.displayName,
        listId: s.listId,
        listName: lists?.find((l) => l._id === s.listId)?.name ?? '',
      })) ?? []

  const prevSelectedListIdsRef = useRef<Array<Id<'lists'>>>([])

  useEffect(() => {
    const prevIds = prevSelectedListIdsRef.current
    const newIds = selectedListIds.filter((id) => !prevIds.includes(id))

    if (newIds.length > 0 && allStreamers) {
      const newStreamers = allStreamers
        .filter((s) => newIds.includes(s.listId))
        .map((s) => s.twitchUsername)

      setVisibleStreamers((prev) => {
        const next = new Set(prev)
        newStreamers.forEach((username) => next.add(username))
        return next
      })
    }

    prevSelectedListIdsRef.current = selectedListIds
  }, [selectedListIds, allStreamers])

  useEffect(() => {
    document.title = 'Groups - Streamer Lists'
    return () => {
      document.title = 'Streamer Lists'
    }
  }, [])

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

  const handleSaveGroup = async () => {
    if (!user || !groupName.trim() || selectedListIds.length === 0 || isSaving)
      return
    setIsSaving(true)
    try {
      await createGroup({
        userId: user._id,
        name: groupName.trim(),
        listIds: selectedListIds,
      })
      setGroupName('')
      setSaveDialogOpen(false)
    } finally {
      setIsSaving(false)
    }
  }

  const handleLoadGroup = (listIds: Array<Id<'lists'>>) => {
    setSelectedListIds(listIds)
  }

  const handleDeleteGroup = async (groupId: Id<'groups'>) => {
    if (!user) return
    if (confirm('Delete this saved group?')) {
      await deleteGroup({ groupId, userId: user._id })
    }
  }

  const getGridCols = (count: number) => {
    if (count === 0) return 'grid-cols-1'
    if (count === 1) return 'grid-cols-1'
    if (count === 2) return 'grid-cols-2'
    if (count <= 4) return 'grid-cols-2'
    if (count <= 6) return 'grid-cols-3'
    if (count <= 9) return 'grid-cols-3'
    return 'grid-cols-4'
  }

  if (lists === undefined || allStreamers === undefined) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
      </div>
    )
  }

  if (lists.length < 2) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-neutral-500">
        <LayoutGrid className="w-16 h-16 mb-4 opacity-50" />
        <p className="text-xl mb-2">Create more lists to use groups</p>
        <p className="text-sm mb-4">
          You need at least 2 lists to create a group
        </p>
        <Link
          to="/lists"
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded transition-colors"
        >
          Create a list
        </Link>
      </div>
    )
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex h-[calc(100vh-64px)] w-full relative">
        <div className="flex-1 bg-black overflow-auto">
          {selectedListIds.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-neutral-500">
              <LayoutGrid className="w-16 h-16 mb-4 opacity-50" />
              <p className="text-xl mb-2">No lists selected</p>
              <p className="text-sm">
                Select lists from the sidebar to view streamers
              </p>
            </div>
          ) : activeStreamers.length === 0 ? (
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
                  <iframe
                    src={`https://player.twitch.tv/?channel=${streamer.twitchUsername}&parent=${window.location.hostname}&muted=true`}
                    frameBorder="0"
                    allowFullScreen
                    scrolling="no"
                    className="w-full h-full"
                    title={streamer.twitchUsername}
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

        <Sidebar
          side="right"
          variant="sidebar"
          collapsible="icon"
          className="z-30"
        >
          <SidebarHeader>
            <div className="py-3">
              <SidebarToggle />
            </div>
          </SidebarHeader>

          <SidebarContent className="group-data-[collapsible=icon]:hidden">
            <div className="px-4 py-3 border-b">
              <h2 className="font-semibold text-lg mb-3">Select Lists</h2>
              <Combobox
                multiple
                value={selectedLists}
                onValueChange={(items) => {
                  setSelectedListIds(items.map((item) => item._id))
                }}
                items={lists}
                isItemEqualToValue={(item, value) => item._id === value._id}
                itemToStringLabel={(item) => item.name}
              >
                <ComboboxChips>
                  <ComboboxValue>
                    {selectedLists.map((item) => (
                      <ComboboxChip key={item._id}>{item.name}</ComboboxChip>
                    ))}
                  </ComboboxValue>
                  <ComboboxChipsInput
                    placeholder="Search lists..."
                    className="w-full"
                  />
                </ComboboxChips>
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

              {selectedListIds.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSaveDialogOpen(true)}
                  className="w-full mt-3"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save as Group
                </Button>
              )}
            </div>

            {saveDialogOpen && (
              <div className="px-4 py-3 border-b bg-muted/50">
                <h3 className="font-medium mb-3">Save Group</h3>
                <Input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveGroup()}
                  placeholder="Group name"
                  disabled={isSaving}
                  className="w-full mb-3"
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleSaveGroup}
                    disabled={!groupName.trim() || isSaving}
                    size="sm"
                    className="flex-1"
                  >
                    Save
                  </Button>
                  <Button
                    onClick={() => {
                      setSaveDialogOpen(false)
                      setGroupName('')
                    }}
                    variant="ghost"
                    size="sm"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {savedGroups && savedGroups.length > 0 && (
              <SidebarGroup>
                <SidebarGroupLabel>Saved Groups</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {savedGroups.map((group) => (
                      <SidebarMenuItem key={group._id}>
                        <div className="flex justify-between">
                          <SidebarMenuButton
                            onClick={() => handleLoadGroup(group.listIds)}
                            className="flex items-center gap-2"
                          >
                            <span className="flex-1 truncate">
                              {group.name}
                            </span>
                          </SidebarMenuButton>
                          <div className="flex items-center gap-1 px-2">
                            <Link
                              to="/groups/$groupId"
                              params={{ groupId: group._id }}
                              className="text-xs text-muted-foreground hover:text-foreground"
                            >
                              View
                            </Link>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => handleDeleteGroup(group._id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )}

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
                  const listStreamers = streamers.filter(
                    (s) => s.listId === list._id,
                  )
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
          </SidebarContent>

          <SidebarRail />
        </Sidebar>
      </div>
    </SidebarProvider>
  )
}

function GroupsPage() {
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
        <AuthenticatedGroupsContent />
      </Authenticated>
    </>
  )
}

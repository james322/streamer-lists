import { useEffect, useState } from 'react'
import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { useMutation, useQuery } from 'convex/react'
import { toast } from 'sonner'
import {
  ArrowLeftFromLine,
  ArrowRightFromLine,
  LayoutGrid,
  Plus,
  Save,
  Users,
} from 'lucide-react'
import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'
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
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'
import { useTwitchAccount } from '@/hooks/use-twitch-account'
import { TwitchPlayer } from '@/components/twitch-player'

export const Route = createFileRoute('/multi')({
  component: MultiStreamPage,
  validateSearch: (search: Record<string, unknown>) => ({
    streamers: (search.streamers as string) || '',
  }),
  head: () => ({
    meta: [{ title: 'Multi Stream' }],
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

function MultiStreamPage() {
  const { streamers: streamersParam } = useSearch({ from: '/multi' })
  const navigate = useNavigate()
  const [visibleStreamers, setVisibleStreamers] = useState<Set<string>>(
    new Set(),
  )
  const [selectedChatStreamer, setSelectedChatStreamer] = useState<
    string | null
  >(null)
  const { twitchAccountId } = useTwitchAccount()
  const [selectedList, setSelectedList] = useState<{
    _id: Id<'lists'>
    name: string
  } | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newListName, setNewListName] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)

  const user = useQuery(
    api.users.getUserByTwitchId,
    twitchAccountId ? { twitchId: twitchAccountId } : 'skip',
  )

  const lists = useQuery(
    api.lists.getUserLists,
    user ? { userId: user._id } : 'skip',
  )

  const addStreamer = useMutation(api.streamers.addStreamer)
  const createList = useMutation(api.lists.createList)

  // Parse streamers from query param
  const streamers = streamersParam
    ? streamersParam.split('|').filter((s) => s.trim())
    : []

  // Initialize all streamers as visible when data loads
  useEffect(() => {
    if (streamers.length > 0 && visibleStreamers.size === 0) {
      setVisibleStreamers(new Set(streamers))
    }
  }, [streamersParam])

  // Update page title
  useEffect(() => {
    if (streamers.length > 0) {
      document.title = `Multi Stream (${streamers.length})`
    } else {
      document.title = 'Multi Stream'
    }

    return () => {
      document.title = 'Streamer Lists'
    }
  }, [streamers.length])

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
    if (streamers.length === 0) return
    if (visibleStreamers.size === streamers.length) {
      setVisibleStreamers(new Set())
    } else {
      setVisibleStreamers(new Set(streamers))
    }
  }

  // Save streamers to list
  const handleSaveToList = async () => {
    if (!user || !selectedList || streamers.length === 0 || isSaving) return
    setIsSaving(true)
    let hasLimitError = false
    try {
      // Add each streamer to the selected list
      for (const streamerUsername of streamers) {
        // Get Twitch user info (optional - will fallback if API fails)
        let twitchUser: { id: string; displayName: string } | null = null
        try {
          const response = await fetch(
            `/api/twitch/user?username=${encodeURIComponent(streamerUsername)}`,
            { credentials: 'include' },
          )
          if (response.ok) {
            twitchUser = await response.json()
          }
        } catch {
          // Continue without twitchId if API fails
        }

        try {
          await addStreamer({
            listId: selectedList._id,
            userId: user._id,
            twitchUsername: streamerUsername.toLowerCase(),
            twitchId: twitchUser?.id,
            displayName: twitchUser?.displayName || streamerUsername,
          })
        } catch (error) {
          if (
            error instanceof Error &&
            error.message.includes('100 streamers')
          ) {
            hasLimitError = true
          }
        }
      }
      setSelectedList(null)
      if (hasLimitError) {
        toast.error('List reached the 100 streamer limit')
      } else {
        toast.success(`Streamers saved to ${selectedList.name}!`)
      }
      // Navigate to multilist page with saved param
      navigate({
        to: '/multilist/$listId',
        params: { listId: selectedList._id },
        search: { saved: true },
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Create new list and save streamers
  const handleCreateListAndSave = async () => {
    if (!user || !newListName.trim() || streamers.length === 0 || isSaving)
      return
    setIsSaving(true)
    let hasLimitError = false
    try {
      // Create the new list
      const listId = await createList({
        userId: user._id,
        name: newListName.trim(),
        isPrivate,
      })

      // Add each streamer to the new list
      for (const streamerUsername of streamers) {
        // Get Twitch user info (optional - will fallback if API fails)
        let twitchUser: { id: string; displayName: string } | null = null
        try {
          const response = await fetch(
            `/api/twitch/user?username=${encodeURIComponent(streamerUsername)}`,
            { credentials: 'include' },
          )
          if (response.ok) {
            twitchUser = await response.json()
          }
        } catch {
          // Continue without twitchId if API fails
        }

        try {
          await addStreamer({
            listId,
            userId: user._id,
            twitchUsername: streamerUsername.toLowerCase(),
            twitchId: twitchUser?.id,
            displayName: twitchUser?.displayName || streamerUsername,
          })
        } catch (error) {
          if (
            error instanceof Error &&
            error.message.includes('100 streamers')
          ) {
            hasLimitError = true
          }
        }
      }

      setNewListName('')
      setShowCreateForm(false)
      // Navigate to multilist page with saved param (toast shown there)
      if (hasLimitError) {
        toast.error('List reached the 100 streamer limit')
        setIsSaving(false)
        return
      }
      navigate({
        to: '/multilist/$listId',
        params: { listId },
        search: { saved: true },
      })
    } finally {
      setIsSaving(false)
    }
  }

  const activeStreamers = streamers.filter((s) => visibleStreamers.has(s))

  useEffect(() => {
    if (activeStreamers.length > 0 && !selectedChatStreamer) {
      setSelectedChatStreamer(activeStreamers[0])
    }
  }, [activeStreamers, selectedChatStreamer])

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

  if (streamers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-neutral-500">
        <LayoutGrid className="w-16 h-16 mb-4 opacity-50" />
        <p className="text-xl mb-2">No streamers specified</p>
        <p className="text-sm mb-4">
          Add streamers to the URL: /multi?streamers=streamer1|streamer2
        </p>
      </div>
    )
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex h-[calc(100vh-64px)] w-full relative">
        {/* Main content area - Grid of streams */}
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
                    key={streamer}
                    className="relative bg-black min-h-[200px]"
                  >
                    <TwitchPlayer
                      channel={streamer}
                      muted={true}
                      className="w-full h-full"
                    />
                    {/* Streamer name overlay */}
                    <div className="absolute top-2 left-2 bg-black/70 px-2 py-1 rounded text-white text-sm font-medium">
                      {streamer}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {activeStreamers.length > 0 && (
            <div className="w-full lg:w-80 h-[300px] lg:h-full border-t lg:border-t-0 lg:border-l border-gray-800 flex flex-col">
              <div className="px-3 py-2 border-b border-gray-800 bg-neutral-900">
                <select
                  value={selectedChatStreamer || ''}
                  onChange={(e) => setSelectedChatStreamer(e.target.value)}
                  className="w-full bg-neutral-800 text-white px-3 py-2 rounded border border-neutral-700 text-sm"
                >
                  {activeStreamers.map((streamer) => (
                    <option key={streamer} value={streamer}>
                      {streamer}
                    </option>
                  ))}
                </select>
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

        {/* Shadcn Sidebar */}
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
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-lg">Custom Multi-View</h2>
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
                {visibleStreamers.size === streamers.length
                  ? 'Hide All'
                  : 'Show All'}
              </Button>
            </div>

            {user && lists && lists.length > 0 && streamers.length > 0 && (
              <div className="px-4 py-3 border-b">
                <h3 className="font-medium text-sm mb-2">Save to List</h3>
                <Combobox
                  value={selectedList}
                  onValueChange={(list) => {
                    if (list) {
                      setSelectedList(list)
                    }
                  }}
                  items={lists}
                  isItemEqualToValue={(item, value) => item._id === value._id}
                  itemToStringLabel={(item) => item.name}
                >
                  <ComboboxInput
                    placeholder="Select a list..."
                    className="w-full"
                  />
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
                {selectedList && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSaveToList}
                    disabled={isSaving}
                    className="w-full mt-2"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {isSaving ? 'Saving...' : 'Save Streamers'}
                  </Button>
                )}
                {!showCreateForm ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowCreateForm(true)}
                    className="w-full mt-2 text-xs"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Create new list & save
                  </Button>
                ) : (
                  <div className="mt-2 space-y-2">
                    <input
                      type="text"
                      value={newListName}
                      onChange={(e) => setNewListName(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === 'Enter' && handleCreateListAndSave()
                      }
                      placeholder="List name"
                      disabled={isSaving}
                      className="w-full px-2 py-1 text-sm border rounded bg-background disabled:opacity-50"
                      autoFocus
                    />
                    <label className="flex items-center gap-2 text-sm text-neutral-400 cursor-pointer">
                      <Checkbox
                        checked={isPrivate}
                        onCheckedChange={(checked) =>
                          setIsPrivate(checked === true)
                        }
                        disabled={isSaving}
                      />
                      Make list private
                    </label>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCreateListAndSave}
                        disabled={!newListName.trim() || isSaving}
                        className="flex-1 text-xs"
                      >
                        {isSaving ? 'Creating...' : 'Create & Save'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setShowCreateForm(false)
                          setNewListName('')
                          setIsPrivate(false)
                        }}
                        disabled={isSaving}
                        className="flex-1 text-xs"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <SidebarGroup>
              <SidebarGroupLabel className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Streamers
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {streamers.map((streamer) => {
                    const isVisible = visibleStreamers.has(streamer)

                    return (
                      <SidebarMenuItem key={streamer}>
                        <SidebarMenuButton
                          onClick={() => toggleStreamer(streamer)}
                          isActive={isVisible}
                          className="flex items-center gap-3"
                        >
                          <Switch
                            checked={isVisible}
                            onCheckedChange={() => toggleStreamer(streamer)}
                            onClick={(e: React.MouseEvent) =>
                              e.stopPropagation()
                            }
                          />
                          <div className="flex-1 min-w-0 text-left">
                            <p className="font-medium truncate">{streamer}</p>
                          </div>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarRail />
        </Sidebar>
      </div>
    </SidebarProvider>
  )
}

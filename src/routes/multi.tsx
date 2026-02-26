import { useEffect, useState } from 'react'
import { Link, createFileRoute, useSearch } from '@tanstack/react-router'
import { useMutation, useQuery } from 'convex/react'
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
import { Switch } from '@/components/ui/switch'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'
import { authClient } from '@/lib/auth-client'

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
  const [visibleStreamers, setVisibleStreamers] = useState<Set<string>>(
    new Set(),
  )
  const [twitchAccountId, setTwitchAccountId] = useState<string | null>(null)
  const [selectedList, setSelectedList] = useState<{
    _id: Id<'lists'>
    name: string
  } | null>(null)
  const [isSaving, setIsSaving] = useState(false)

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
    }

    fetchTwitchAccount()
  }, [])

  const user = useQuery(
    api.users.getUserByTwitchId,
    twitchAccountId ? { twitchId: twitchAccountId } : 'skip',
  )

  const lists = useQuery(
    api.lists.getUserLists,
    user ? { userId: user._id } : 'skip',
  )

  const addStreamer = useMutation(api.streamers.addStreamer)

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
    try {
      // Add each streamer to the selected list
      for (const streamerUsername of streamers) {
        try {
          await addStreamer({
            listId: selectedList._id,
            userId: user._id,
            twitchUsername: streamerUsername,
          })
        } catch (error) {
          // Streamer might already exist in list, continue
          console.log(`Failed to add ${streamerUsername}:`, error)
        }
      }
      setSelectedList(null)
      alert(`Streamers saved to ${selectedList.name}!`)
    } finally {
      setIsSaving(false)
    }
  }

  const activeStreamers = streamers.filter((s) => visibleStreamers.has(s))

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
        <div className="flex-1 bg-black overflow-auto">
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
                <div key={streamer} className="relative bg-black min-h-[200px]">
                  <iframe
                    src={`https://player.twitch.tv/?channel=${streamer}&parent=${window.location.hostname}&muted=true`}
                    frameBorder="0"
                    allowFullScreen
                    scrolling="no"
                    className="w-full h-full"
                    title={streamer}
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
                <div className="mt-2 text-xs text-center">
                  <Link
                    to="/lists"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Plus className="w-3 h-3 inline mr-1" />
                    Create new list
                  </Link>
                </div>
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

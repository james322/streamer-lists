import { useEffect, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery } from 'convex/react'
import { Edit2, List, Lock, Plus, Trash2 } from 'lucide-react'

import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'
import { authClient } from '@/lib/auth-client'
import { Checkbox } from '@/components/ui/checkbox'

export const Route = createFileRoute('/lists')({
  component: ListsPage,
})

function ListsPage() {
  const { data: session, isPending: authPending } = authClient.useSession()
  const [newListName, setNewListName] = useState('')
  const [newListIsPrivate, setNewListIsPrivate] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<Id<'lists'> | null>(null)
  const [editingName, setEditingName] = useState('')
  const [editingIsPrivate, setEditingIsPrivate] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [twitchAccountId, setTwitchAccountId] = useState<string | null>(null)

  const getOrCreateUser = useMutation(api.users.getOrCreateUser)

  // Fetch the actual Twitch account ID when session is available
  useEffect(() => {
    const fetchTwitchAccount = async () => {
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
  }, [session])

  // Query user by actual Twitch account ID
  const user = useQuery(
    api.users.getUserByTwitchId,
    twitchAccountId ? { twitchId: twitchAccountId } : 'skip',
  )

  // Sync user to Convex when we have the Twitch account ID
  useEffect(() => {
    const syncUser = async () => {
      if (session?.user && twitchAccountId && user === null && !isSyncing) {
        setIsSyncing(true)
        try {
          await getOrCreateUser({
            twitchId: twitchAccountId, // Actual Twitch account ID
            username: session.user.name,
            displayName: session.user.name,
            avatar: session.user.image ?? undefined,
            email: session.user.email ?? undefined,
          })
        } catch (error) {
          console.error('Failed to sync user:', error)
        } finally {
          setIsSyncing(false)
        }
      }
    }

    syncUser()
  }, [session, twitchAccountId, user, isSyncing, getOrCreateUser])

  const lists = useQuery(
    api.lists.getUserLists,
    user ? { userId: user._id } : 'skip',
  )

  const createList = useMutation(api.lists.createList)
  const updateList = useMutation(api.lists.updateList)
  const deleteList = useMutation(api.lists.deleteList)

  if (authPending) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
      </div>
    )
  }

  if (!session?.user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-neutral-500">Sign in to view your lists</p>
        <Link
          to="/login"
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded transition-colors"
        >
          Sign in with Twitch
        </Link>
      </div>
    )
  }

  const handleCreateList = async () => {
    if (!newListName.trim() || !user || isCreating) return
    setIsCreating(true)
    try {
      await createList({
        userId: user._id,
        name: newListName.trim(),
        isPrivate: newListIsPrivate,
      })
      setNewListName('')
      setNewListIsPrivate(false)
    } finally {
      setIsCreating(false)
    }
  }

  const handleUpdateList = async (listId: Id<'lists'>) => {
    if (!editingName.trim() || isUpdating) return
    setIsUpdating(true)
    try {
      await updateList({
        listId,
        name: editingName.trim(),
        isPrivate: editingIsPrivate,
      })
      setEditingId(null)
      setEditingName('')
      setEditingIsPrivate(false)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDeleteList = async (listId: Id<'lists'>) => {
    if (confirm('Delete this list and all its streamers?')) {
      await deleteList({ listId })
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">My Lists</h1>

      <div className="mb-8">
        <div className="flex gap-3 mb-3">
          <input
            type="text"
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreateList()}
            placeholder="New list name (e.g., Art Streams)"
            disabled={isCreating}
            className="flex-1 px-4 py-2 rounded border border-neutral-300 dark:border-neutral-700 bg-transparent focus:outline-none focus:border-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            onClick={handleCreateList}
            disabled={!newListName.trim() || !user || isCreating}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded transition-colors min-w-[100px] justify-center"
          >
            {isCreating ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <Plus size={18} />
                Create
              </>
            )}
          </button>
        </div>
        <label className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400 cursor-pointer">
          <Checkbox
            checked={newListIsPrivate}
            onCheckedChange={(checked) => setNewListIsPrivate(checked === true)}
            disabled={isCreating}
          />
          Make list private
        </label>
      </div>

      {lists === undefined ? (
        <div className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-purple-200 border-t-purple-600" />
        </div>
      ) : lists.length === 0 ? (
        <div className="text-center py-12 text-neutral-500">
          <List size={48} className="mx-auto mb-4 opacity-50" />
          <p>No lists yet. Create one above!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {lists.map((list) => (
            <div
              key={list._id}
              className="flex items-center gap-3 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:border-purple-500 transition-colors"
            >
              {editingId === list._id ? (
                <div className="flex flex-col space-y-2 w-full">
                  <div className="flex-1 flex items-center gap-3">
                    <div className="flex-1 flex flex-col gap-2">
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === 'Enter' && handleUpdateList(list._id)
                        }
                        disabled={isUpdating}
                        className="w-full px-3 py-2 rounded border border-neutral-300 dark:border-neutral-700 bg-transparent focus:outline-none focus:border-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        autoFocus
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => handleUpdateList(list._id)}
                        disabled={isUpdating}
                        className="px-4 py-2 text-sm bg-purple-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed min-w-[70px]  flex items-center justify-center"
                      >
                        {isUpdating ? (
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        ) : (
                          'Save'
                        )}
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        disabled={isUpdating}
                        className="px-4 py-2 text-sm text-neutral-500 hover:text-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed "
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer">
                    <Checkbox
                      checked={editingIsPrivate}
                      onCheckedChange={(checked) =>
                        setEditingIsPrivate(checked === true)
                      }
                      disabled={isUpdating}
                    />
                    Make list private
                  </label>
                </div>
              ) : (
                <>
                  <Link
                    to="/list/$listId"
                    params={{ listId: list._id }}
                    className="flex-1 font-medium hover:text-purple-500 transition-colors flex items-center gap-2"
                  >
                    {list.name}
                    {list.isPrivate && (
                      <Lock size={14} className="text-neutral-400" />
                    )}
                  </Link>
                  <button
                    onClick={() => {
                      setEditingId(list._id)
                      setEditingName(list.name)
                      setEditingIsPrivate(list.isPrivate)
                    }}
                    className="p-2 text-neutral-400 hover:text-neutral-600 transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteList(list._id)}
                    className="p-2 text-neutral-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

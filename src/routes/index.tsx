import { Link, createFileRoute } from '@tanstack/react-router'
import { List, Play, Zap } from 'lucide-react'
import { authClient } from '@/lib/auth-client'

export const Route = createFileRoute('/')({ component: HomePage })

function HomePage() {
  const { data: session } = authClient.useSession()

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      <section className="relative py-20 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-purple-600/10 to-purple-500/10" />
        <div className="relative max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-4 mb-6">
            <svg
              className="h-16 w-16 text-purple-500"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
            </svg>
            <h1 className="text-5xl md:text-6xl font-black text-white">
              Streamer Lists
            </h1>
          </div>
          <p className="text-xl text-gray-300 mb-8">
            Create lists of your favorite Twitch streamers. Watch with
            auto-switch when they go offline.
          </p>

          {session?.user ? (
            <Link
              to="/lists"
              className="inline-flex items-center gap-2 px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors shadow-lg shadow-purple-500/30"
            >
              <List size={20} />
              View My Lists
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors shadow-lg shadow-purple-500/30"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
              </svg>
              Sign in with Twitch
            </Link>
          )}
        </div>
      </section>

      <section className="py-16 px-6 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 text-center">
            <List className="w-10 h-10 text-purple-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">
              Create Lists
            </h3>
            <p className="text-gray-400 text-sm">
              Organize streamers by category - art, gaming, music, and more.
            </p>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 text-center">
            <Play className="w-10 h-10 text-purple-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">
              Watch Live
            </h3>
            <p className="text-gray-400 text-sm">
              Embedded Twitch player right in the app. No tab switching.
            </p>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 text-center">
            <Zap className="w-10 h-10 text-purple-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">
              Auto-Switch
            </h3>
            <p className="text-gray-400 text-sm">
              When a streamer goes offline, automatically switch to the next
              live one.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

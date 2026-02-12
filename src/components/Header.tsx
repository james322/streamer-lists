import { Link } from '@tanstack/react-router'
import { List, Moon, Sun } from 'lucide-react'
import AuthHeader from '../integrations/better-auth/header-user.tsx'
import { authClient } from '@/lib/auth-client'
import { useTheme } from '@/lib/use-theme'

export default function Header() {
  const { data: session } = authClient.useSession()
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="p-4 flex items-center justify-between bg-gray-900 text-white border-b border-gray-800 relative z-50">
      <div className="flex items-center gap-6">
        <Link to="/" className="flex items-center gap-2">
          <svg
            className="h-6 w-6 text-purple-500"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
          </svg>
          <span className="text-xl font-bold">Streamer Lists</span>
        </Link>
        {session?.user && (
          <Link
            to="/lists"
            className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors"
          >
            <List size={18} />
            My Lists
          </Link>
        )}
      </div>
      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          className="p-2 text-gray-400 hover:text-white transition-colors"
          title={
            theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
          }
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <AuthHeader />
      </div>
    </header>
  )
}

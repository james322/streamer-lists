import { Link } from '@tanstack/react-router'
import { List } from 'lucide-react'
import AuthHeader from '../integrations/better-auth/header-user.tsx'
import { authClient } from '@/lib/auth-client'

export default function Header() {
  const { data: session } = authClient.useSession()

  return (
    <header className="p-4 flex items-center justify-between bg-gray-900 text-white border-b border-gray-800 relative z-50">
      <div className="flex items-center gap-6">
        <Link to="/" className="flex items-center gap-2">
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
        <AuthHeader />
      </div>
    </header>
  )
}

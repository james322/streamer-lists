import { Link } from '@tanstack/react-router'
import { AuthLoading, Authenticated, Unauthenticated } from 'convex/react'
import { authClient } from '@/lib/auth-client'

function AuthenticatedHeader() {
  const { data: session } = authClient.useSession()

  if (!session?.user) {
    return null
  }

  return (
    <div className="flex items-center gap-3">
      {session.user.image ? (
        <img src={session.user.image} alt="" className="h-8 w-8 rounded-full" />
      ) : (
        <div className="h-8 w-8 rounded-full bg-purple-600 flex items-center justify-center">
          <span className="text-xs font-medium text-white">
            {session.user.name.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{session.user.name}</p>
      </div>
      <button
        onClick={() =>
          authClient.signOut({
            fetchOptions: {
              onSuccess: () => {
                window.location.href = '/'
              },
            },
          })
        }
        className="text-sm text-gray-400 hover:text-white transition-colors"
      >
        Sign out
      </button>
    </div>
  )
}

function AuthHeader() {
  return (
    <>
      <AuthLoading>
        <div className="h-8 w-8 rounded-full bg-gray-700 animate-pulse" />
      </AuthLoading>
      <Unauthenticated>
        <Link
          to="/login"
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded transition-colors"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
          </svg>
          Sign in with Twitch
        </Link>
      </Unauthenticated>
      <Authenticated>
        <AuthenticatedHeader />
      </Authenticated>
    </>
  )
}

export default AuthHeader

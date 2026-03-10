import { createFileRoute } from '@tanstack/react-router'
import { AuthLoading, Authenticated, Unauthenticated } from 'convex/react'
import { authClient } from '@/lib/auth-client'

export const Route = createFileRoute('/login')({
  component: LoginPage,
  head: () => ({
    meta: [
      {
        title: 'Sign In',
      },
    ],
  }),
})

function AuthenticatedContent() {
  const { data: session } = authClient.useSession()

  if (!session?.user) {
    return null
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6 p-4">
      <div className="flex items-center gap-4">
        {session.user.image ? (
          <img
            src={session.user.image}
            alt=""
            className="h-16 w-16 rounded-full"
          />
        ) : (
          <div className="h-16 w-16 rounded-full bg-purple-600 flex items-center justify-center">
            <span className="text-2xl font-bold text-white">
              {session.user.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        <div>
          <p className="text-xl font-semibold">{session.user.name}</p>
          <p className="text-neutral-500">{session.user.email}</p>
        </div>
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
        className="px-6 py-2 text-sm font-medium border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors rounded"
      >
        Sign out
      </button>
    </div>
  )
}

function UnauthenticatedContent() {
  const handleSignIn = async () => {
    await authClient.signIn.social({
      provider: 'twitch',
      callbackURL: '/',
    })
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6 p-4">
      <h1 className="text-3xl font-bold">Streamer Lists</h1>
      <p className="text-neutral-500 text-center max-w-md">
        Create lists of your favorite streamers and watch them with auto-switch
        when they go offline.
      </p>
      <button
        onClick={handleSignIn}
        className="flex items-center gap-3 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded transition-colors"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
        </svg>
        Sign in with Twitch
      </button>
    </div>
  )
}

function LoginPage() {
  return (
    <>
      <AuthLoading>
        <div className="flex items-center justify-center min-h-screen">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
        </div>
      </AuthLoading>
      <Unauthenticated>
        <UnauthenticatedContent />
      </Unauthenticated>
      <Authenticated>
        <AuthenticatedContent />
      </Authenticated>
    </>
  )
}

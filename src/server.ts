import * as Sentry from '@sentry/cloudflare'
import {
  createStartHandler,
  defaultStreamHandler,
} from '@tanstack/react-start/server'

type Env = Record<string, string>

const handler = createStartHandler(defaultStreamHandler)

export default Sentry.withSentry(
  (env: Env) => ({
    dsn: env.VITE_SENTRY_DSN,
    tracesSampleRate: 0.1,
    sendDefaultPii: true,
  }),
  {
    async fetch(request: Request, _env: Env, _ctx: unknown) {
      return await handler(request)
    },
  },
)

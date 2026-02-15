# Streamer Lists App

## Overview

A web app where users sign in with Twitch, create lists of streamers, and watch them via Twitch embeds with auto-switching when streamers go offline.

## Tech Stack

- **Frontend**: TanStack Start (React 19), TanStack Router, TanStack Query
- **Backend**: Convex (database + functions)
- **Auth**: better-auth with Twitch OAuth
- **Styling**: Tailwind CSS 4 + shadcn/ui components
- **Deployment**: Cloudflare Workers (via Wrangler)

## Commands

- `npm run dev` - Start dev server on port 3000
- `npm run build` - Build for production
- `npm run check` - Format + lint
- `npx convex dev` - Run Convex dev server (run alongside `npm run dev`)

## Project Structure

```
src/
├── components/        # UI components (shadcn/ui style)
├── routes/            # TanStack Router file-based routes
├── integrations/      # Third-party integrations (convex, better-auth, tanstack-query)
├── lib/               # Utilities
convex/
├── schema.ts          # Database schema
├── *.ts               # Backend functions (queries, mutations, actions)
```

## Implementation Plan

### Phase 1: Authentication ✅

- [x] Configure better-auth with Twitch OAuth provider
- [x] Create sign-in/sign-out UI (`/login` route)
- [x] Store user info in Convex (users table)

### Phase 2: Database Schema ✅

- [x] `users` - Twitch user data (id, username, avatar, twitchId)
- [x] `lists` - User's streamer lists (id, userId, name)
- [x] `listStreamers` - Streamers in lists (id, listId, twitchUsername, order)

### Phase 3: Core Features

- [x] Create/edit/delete lists
- [x] Search and add streamers to lists (via Twitch API)
- [x] Reorder streamers within a list
- [x] Remove streamers from lists

### Phase 4: Viewer Experience

- [x] List view page with Twitch embed player
- [x] Show live/offline status for each streamer (poll Twitch API)
- [x] Auto-select first live streamer when opening list
- [x] Auto-switch to next live streamer when current goes offline

### Phase 5: Polish

- [ ] Responsive design
- [ ] Loading states and error handling
- [ ] User settings/preferences

## Twitch Integration Notes

- **Auth**: Use Twitch OAuth via better-auth for sign-in
- **API**: Use Twitch Helix API to check stream status
- **Embed**: Use Twitch's embedded player (`<iframe>` or official embed library)
- **Webhooks** (optional): EventSub for real-time offline notifications

## Conventions

- Use Convex for all data storage and backend logic
- Keep components small and focused
- Use TanStack Query (via `@convex-dev/react-query`) for Convex data
- File-based routing with TanStack Router
- **Page Titles**: Always use TanStack Router's head management for setting document titles. Example:
  ```typescript
  export const Route = createFileRoute('/lists')({
    component: ListsPage,
    head: () => ({
      meta: [
        {
          title: 'My lists',
        },
      ],
    }),
  })
  ```

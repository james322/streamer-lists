# Streamer Lists

A web app for Twitch viewers to create and manage lists of their favorite streamers.

## Pages

| Route                | Description                                                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| `/`                  | **Home** — Landing page showing app features. Sign in with Twitch or go to your lists.                                                                                         |
| `/login`             | **Sign In** — Sign in with Twitch OAuth, or view your account and sign out if already authenticated.                                                                           |
| `/lists`             | **My Lists** — View all your streamer lists. Create new lists, edit names, toggle privacy, or delete lists.                                                                    |
| `/list/:listId`      | **List Details** — View a specific list. Search Twitch to add streamers, reorder them, or remove them from the list.                                                           |
| `/watch/:listId`     | **Watch** — Watch streams from a list with an embedded Twitch player. Shows live/offline status and auto-switches to the next live streamer when the current one goes offline. |
| `/multilist/:listId` | **Multi-View** — Watch all streamers in a list simultaneously in a grid layout. Toggle which streamers to display.                                                             |
| `/multi`             | **Custom Multi-View** — Create a custom multi-stream grid by passing streamers as a query param (`?streamers=streamer1                                                         | streamer2`). Can save selected streamers to a list. |
| `/groups`            | **Groups** — Combine multiple lists into a single multi-view. Select which lists to view, toggle individual streamers, and save combinations of lists as named groups.         |
| `/groups/:groupId`   | **Group View** — View a saved group. Shows all streamers from the group's lists in a grid layout.                                                                              |

## What it does

- Sign in with Twitch
- Create custom lists to organize your favorite streamers
- See which streamers are currently live
- Watch streams directly in the app
- Automatically switches to the next live streamer when your current one goes offline
- Watch multiple streams at once in multi-view mode
- Group multiple lists together and watch all their streamers in a combined grid view

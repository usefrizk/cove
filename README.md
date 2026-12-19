# Cove

A small social app for people who build things: a calm feed, posts with photos,
threaded comments, bookmarks, profiles you can follow and notifications.

![Cove feed](docs/screenshot-feed.png)

## Features

- **Accounts** - sign up, sign in, session kept between reloads, change password.
- **Feed** - "For you" and "Following", load more, warm skeletons, empty and
  error states.
- **Posts** - text and/or photo, audience (public / followers / only me), edit,
  delete, like, bookmark, copy link and share with an optional caption.
- **Comments** - paginated threads, replies, likes, edit and delete your own
  comment or reply, optional photo on a comment.
- **Profiles** - cover and avatar with photo upload, counters, tabs for Posts,
  Saved, About and Settings, follow and unfollow other people.
- **Notifications** - unread badge in the navbar, mark one or all as read, open
  the post a notification is about.
- **Everywhere** - responsive from 390px up, with a bottom bar on mobile.

| Profile | Mobile |
| --- | --- |
| ![Profile](docs/screenshot-profile.png) | ![Mobile feed](docs/screenshot-mobile.png) |

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · axios ·
react-hook-form + zod · react-hot-toast · lucide-react

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

## Project structure

```
src/
  serives/     API modules (api.ts is the axios instance: base URL, token, 401)
  components/  Navbar, Sidebar, PostCard, Comments, modals, avatars, states
  pages/       Feed, Profile, PostDetails, Notifications, Login, Register
  Layouts/     Authlayout (app shell) and Mainlayout (sign-in screens)
  context/     AuthContext: the signed-in user, refreshed on load
  types/       API and entity types
  utils/       date, plural and class helpers
  Skealton/    loading skeletons
```

## API

The app talks to the Route Posts backend (`https://route-posts.routemisr.com`).
Sign-in returns a bearer token that is stored in `localStorage` and attached to
every request by `src/serives/api.ts`; a `401` clears the session and returns to
`/login`. No API key or environment variable is needed.

## Design

Warm editorial: paper `#F7F3EC`, ink `#1B1712`, one ember accent `#E1502B`,
Fraunces for titles and the wordmark, Inter for everything else.

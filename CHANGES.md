# Cove - what changed

Cove is the new name and identity for your Route Posts app. Same flows, same
API, same structure - new design.

## Run it

```bash
npm install
npm run dev
```

`npm run build` now passes (it failed before with 12 TypeScript errors).

## Design direction

Warm editorial instead of the default training-project look:

- **Palette** - paper `#F7F3EC` canvas, ink `#1B1712` text and surfaces, one
  ember accent (`#E1502B`), moss green used only as a second highlight. No blue.
- **Type** - Fraunces (variable serif) for the wordmark, page titles and big
  numbers; Inter for everything you read in a row or a button.
- **Shape** - 24px cards on hairline borders, soft warm shadows instead of
  heavy drops, pill navigation, 12px controls.
- **Brand mark** - a gradient wave inside a dark tile (navbar, favicon, auth
  panel, profile cover texture).
- **Motion** - cards fade up on mount, modals pop, skeletons shimmer, buttons
  press in. Nothing moves on its own.
- **Voice** - "Cove", "A calmer place to share what you build". No academy copy,
  no fake stats, no Route anywhere in the interface.

## What was broken or missing

- `npm run build` / `tsc -b` failed with 12 errors: login/register handlers typed
  as `FormData` while react-hook-form passes an object, `data.post` read from a
  response typed `data.posts`, an async `useEffect`, unused imports.
- `pages/Profile.tsx` and `pages/Nitification.tsx` were stubs (one word each).
- Post edit/delete menu items had no handlers; like/share/bookmark did nothing;
  the card offered Edit/Delete on other people's posts too.
- Post details only showed `topComment`: no comment list, composer, replies, edit
  or delete; the comment input had no handler and the close button pointed at
  `/feed`, which is not a route.
- The signed-in user was never fetched, so the navbar showed a random pravatar
  and the composer showed a hardcoded "mostafa" with a broken image.
- Every service repeated the base URL and the Authorization header by hand; an
  expired token left the app stuck instead of returning to the sign-in screen.

## What was added

- `src/serives/api.ts`: one axios instance (base URL, bearer token, 401 -> /login,
  readable error helper). Kept `PostServies.ts` / `AuthServies.ts`, added
  `CommentServies.ts`, `UserServies.ts`, `NotificationServies.ts`.
- `src/context/AuthContext.tsx`: the signed-in user in state, refreshed on load.
- Profile page: own profile and other users (`/profile/:id`), cover + avatar with
  photo upload, counters, Posts / Saved / About / Settings tabs, follow, change
  password, sign out.
- Comments: paginated list, add (text and/or photo), edit, delete, replies,
  likes, counts that update in place, confirm dialogs.
- Post editing: text, audience (public / followers / only me), replace the photo.
- Post actions: like, bookmark, copy link, share with an optional caption
  (409 "already shared" handled), delete with confirmation.
- Notifications page with unread highlight, navbar badge, mark one/all read.
- Feed: For you / Following tabs, refresh, load more, empty and error states.
- Shared UI: modal, confirm dialog, lightbox, avatars with initials fallback,
  warm skeletons, toasts bottom-right, 404 page.

## Notes

- The backend accepts `privacy` = `public` | `following` | `only_me`, so the
  composer and the edit modal use exactly those.
- `@heroui/react` is still in package.json; the new screens use Tailwind inputs
  with react-hook-form + zod so the forms look consistent.
- Nothing was pushed to GitHub and nothing was deployed.

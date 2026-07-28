# Story 19 – Push Notifications (FCM)

## Objective

Let a user who isn't actively connected receive a push notification (via
Firebase Cloud Messaging) when a friend sends them a message, so they find
out even with the app backgrounded or killed. Tapping the notification opens
that conversation client-side; this story only has to get the data there.

This is a **Phase 3** addition. Phase 1's `project-context.md` explicitly
listed "Push notifications" under "What NOT to Build" — this story
supersedes that line (see the accompanying project-context.md update).
Every REST endpoint, response shape, and domain rule from Phases 1–2 stays
unchanged; this is strictly additive, same pattern Story 18 used for
WebSockets.

## AI Prompt

```text
Add `firebase-admin` as a dependency.

New `src/db/schema/deviceTokens.js`: a `device_tokens` table (`id` uuid pk,
`user_id` uuid fk -> users.id cascade, `token` text unique not null,
`platform` text not null, `created_at`/`updated_at` timestamptz). Export it
from `src/db/schema/index.js` and generate the migration.

New `src/repositories/deviceToken.repository.js`: `upsertToken({ userId,
token, platform })` (repoints an existing token to a new user if it's
already registered — a device can log into a different account),
`deleteToken(token)`, `findTokensByUserId(userId)`.

New `src/config/firebase.js`: reads `FIREBASE_SERVICE_ACCOUNT_JSON` (a
base64-encoded service account JSON) from env, initializes firebase-admin
and exports a `messaging` instance — `null` if the env var isn't set (same
"feature silently disabled without config" pattern `config/s3.js` /
`profile.service.js` already use for avatar uploads), logged once at
startup, never a crash.

New `src/realtime/push.js`: `sendPushToUser(userId, { title, body, data })`
— a no-op if `messaging` is null or the user has no registered device
tokens; otherwise `sendEachForMulticast` to every token, with
`android.notification.sound`/`apns.payload.aps.sound` both set to
`"default"` and an Android `channelId: "messages"` (the client creates a
channel with that exact id). On a
`messaging/registration-token-not-registered` error for a given token,
delete it via the repository (best-effort cleanup, not part of the
critical path).

New `devices` module (`src/modules/devices/`) mirroring the `profile`
module's structure: `POST /api/devices/register` (`{ token, platform }`,
`platform` must be `"android"` or `"ios"`) upserts the token for
`req.user.id`; `DELETE /api/devices/register` (`{ token }`) deletes it
(called on logout — no auth-ownership check needed, deleting an unowned
token is harmless). Mount at `/api/devices` in `src/routes/index.js`.

Wire `messages.service.js`'s `sendMessage`: after its existing
`sendToUser(receiverId, { type: "message:new", ... })` broadcast, if
`isConnected(receiverId)` (from `connectionRegistry.js`) is false, fire off
(don't await/block the response — catch and log errors) a push via
`sendPushToUser(receiverId, { title: <sender's name>, body: message,
data: { type: "message:new", senderId } })`. An open socket already
delivered this live, so only push when there isn't one — the client's own
local-notification path (a separate frontend story) covers the connected
case, so this avoids double-notifying.

Add a `GET /api/friends/:id` endpoint (append after the existing static
`/friends/*` routes so it doesn't shadow them) returning a single friend in
the same shape as `GET /api/friends`'s rows, 403 if the caller and `:id`
aren't friends, 404 if `:id` doesn't exist. This lets a client resolve a
push notification's bare `senderId` back into a full friend object to open
the Chat Screen with — the push payload itself only carries the id to keep
it small.

Add `FIREBASE_SERVICE_ACCOUNT_JSON=` to `.env.example` with a comment
explaining it's base64 and where to generate it (Firebase Console > Project
Settings > Service Accounts > Generate new private key).
```

## Acceptance Criteria

- `device_tokens` migration applies cleanly; `user_id` cascades on user
  deletion
- `POST /api/devices/register` with a valid `{ token, platform }` upserts a
  row; calling it twice with the same token updates rather than duplicates
  (unique constraint on `token`)
- `POST /api/devices/register` with a missing/invalid `platform` returns
  `400`
- `DELETE /api/devices/register` removes the row for that token; deleting a
  token that doesn't exist is a silent success, not an error
- Sending a message via `POST /api/messages` to a receiver with **no open
  socket** and at least one registered device token results in an FCM push
  with the sender's name as the title, the message text as the body, sound
  set, and `data.senderId`/`data.type` present
- Sending a message to a receiver **with an open socket** does not trigger
  an FCM push (only the existing `message:new` socket event fires) — no
  double notification
- `FIREBASE_SERVICE_ACCOUNT_JSON` unset: the server starts normally, logs a
  warning once, and `sendMessage` behaves exactly as before this story
  (socket broadcast only, no error, no crash)
- A push to a stale/uninstalled token's error is caught, logged, and that
  token is deleted — it never fails or blocks the `POST /api/messages`
  response
- `GET /api/friends/:id` returns the friend's `{ id, name, avatarUrl,
  isOnline, lastSeen }` for an accepted friend, `403` for a non-friend
  (including a user that exists but isn't connected), `404` for a
  non-existent id
- `GET /api/friends/requests` and every other existing `/api/friends/*`
  route still resolves to its own handler (the new `/:id` route must not
  shadow them)
- `npm run lint` and `npm test` pass; no existing REST response shape
  changed

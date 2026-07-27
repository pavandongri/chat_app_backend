# Story 18 – Real-Time Transport (WebSockets)

## Objective

Add a WebSocket layer alongside the existing REST API so the frontend can
receive live message delivery, live presence (online/offline), and typing
indicators, instead of relying solely on manual refresh.

This is a **Phase 2** addition. Phase 1's `project-context.md` explicitly
listed "WebSockets or any real-time transport" under "What NOT to Build" —
this story supersedes that line and the online-status domain rule (see the
project-context.md update that ships with this story). Every REST endpoint,
response shape, and domain rule from Phase 1 stays unchanged; this is
strictly additive.

## AI Prompt

```text
Add a `ws`-based WebSocket server attached to the same HTTP server Express
already listens on (`src/index.js` needs to switch from `app.listen` to
`http.createServer(app)` + `server.listen`, so the WS upgrade and REST API
share one port — required for this to work through the existing ngrok
tunnel).

New `src/realtime/` module:

- `connectionRegistry.js` — in-memory `Map<userId, Set<WebSocket>>` (a user
  can have more than one open socket — multiple devices/tabs). Exposes
  `addConnection`, `removeConnection`, `getConnections`, `isConnected`.
- `socketServer.js` — creates the `WebSocketServer` at path `/ws`. Auth
  handshake: read `token` from the connection URL's query string, verify it
  with the same `jsonwebtoken` secret/logic as `middleware/auth.js` (extract
  a shared `verifyToken` helper into `utils/jwt.js` so the logic isn't
  duplicated). Reject the upgrade (close with 1008) if the token is
  missing/invalid.

  On connect: register the connection, call
  `userRepository.updateLastSeen` (same effect as the existing heartbeat
  endpoint), then broadcast `presence:update` (`{ userId, isOnline: true,
  lastSeen }`) to every accepted friend
  (`friendRequestRepository.findAcceptedFriendIds`) that has this event
  wired up.

  On disconnect: deregister the connection; if that was the user's last
  open socket, call `userRepository.updateLastSeen` again and broadcast
  `presence:update` with `isOnline: false`.

  On incoming message: parse JSON, only handle `{ type: "typing:start", to
  }` / `{ type: "typing:stop", to }` — verify sender and `to` are friends
  (reuse `friendRequestRepository.areFriends`) before relaying a `{ type:
  "typing", data: { from: senderId, isTyping } }` event to `to`'s open
  sockets. Anything else is ignored, not an error.

- `broadcast.js` — `sendToUser(userId, event)` (stringify + send to every
  socket for that user, silently skipping if none are open) and
  `broadcastPresence(userId, isOnline)` (looks up friend ids and calls
  `sendToUser` for each).

Wire `messages.service.js`'s existing mutations to broadcast after their
DB write already succeeds (don't change their return values or the REST
response shape):

- `sendMessage` → `message:new` to `receiverId` with the created row.
- `editMessage` → `message:edited` to the message's `receiverId` with the
  updated row.
- `deleteMessage` → `message:deleted` to the message's `receiverId` with
  `{ id, senderId, receiverId }` (grabbed before the delete).
- `getConversation`'s existing `markSeen` call → if it actually flipped any
  rows, `message:seen` to `friendId` (the original sender) with `{ seenBy:
  userId }`.

Do not add a message-send or typing REST endpoint — sending stays REST-only
(the socket only pushes live notifications of what REST already did) and
typing is socket-only (no REST fallback needed, it's inherently ephemeral).
```

## Acceptance Criteria

- `GET`/`POST`/`PUT`/`DELETE` on `/api/messages*` are byte-for-byte
  unchanged in request/response shape — this story adds a side channel, it
  does not modify any REST contract
- A client can open `ws://<host>/ws?token=<validJWT>` and stay connected;
  an invalid/missing token gets the connection closed immediately (code
  1008), never a hung/open unauthenticated socket
- Sending a message via `POST /api/messages` results in a `message:new`
  event delivered to the receiver's open socket(s) within the same
  request, with a payload matching the REST response's `data` shape
- Editing/deleting a message the same way notifies the other participant
  via `message:edited` / `message:deleted`; a user editing/deleting their
  own message while offline still succeeds over REST (broadcast is
  best-effort, never blocks or fails the REST call)
- Fetching a conversation (`GET /api/messages/:friendId`) that actually
  marks messages seen notifies the original sender via `message:seen`;
  fetching a conversation with nothing to mark seen sends no event
- Connecting a socket immediately updates `last_seen` and pushes
  `presence:update` (`isOnline: true`) to every accepted friend who has an
  open socket; closing the user's last open socket does the same with
  `isOnline: false`. A user with two open sockets closing one does not
  trigger an offline broadcast.
- `typing:start` / `typing:stop` sent to a non-friend is silently dropped
  (no relay, no error) — same friendship rule as messaging
- None of this touches `GET /api/friends` or `GET /api/profile` — their
  `isOnline`/`last_seen` fields keep working exactly as before (Story 10),
  computed from `last_seen`, for any client that never opens a socket
- A broadcast to a user with no open socket (offline) is a silent no-op —
  never an error, never queued/retried
- `npm run lint` and `npm test` pass; no new dependency beyond `ws` itself

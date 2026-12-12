# Multi-client WS (seats) — status

The backend WebSocket used to serve exactly one client. It now serves up to 16:
**one control seat + N observer seats**. Protocol: `reference/ws-protocol.md` →
"Seats". This page is the design record and the deferred list.

## What shipped

- **Transport** (`backend/include/xi/xi_ws_server.hpp`). Every connection has a
  `ConnId`, its own outbound queue, its own writer thread and its own byte cap. A slow
  or wedged observer is dropped alone (same drop-not-queue policy as the old single
  client); it can never cost the controller a frame. The old connection-epoch tag is
  gone: a frame lives in one connection's queue and dies with it, so it cannot cross
  connections by construction. The server only tracks *who* holds the control seat
  (`claim_control(conn, force)`), never what a seat may do.
- **Policy** (`backend/src/service_seat.cpp`, ~170 lines, WS poll thread only).
  Observer allow-list of read-only core commands; `exchange_instance` for observers
  only for commands a plugin lists in `plugin.json` `readonly_commands`; the
  `claim_control` command; per-connection `hello` (`conn`, `role`, `controller`);
  `control_changed` broadcast; replies routed to the requester only (`reply_text`).
- **Plugins learn about connections with no ABI change to the data path.** The core
  stamps `"$conn":<id>` as the first key of each WS-originated `exchange_instance`
  cmd, and sends `{"command":"$conn_closed","conn":<id>}` to every live instance of a
  plugin that sets `"conn_events": true`. Targeted binary: new frozen capability
  interface `xi.emit@3` (`emit_binary_owned_to`, SDK wrapper
  `Plugin::emit_binary_owned_to`), one shared buffer for N recipients.
- **expose** keeps subscriptions and upstream controls per connection and sends each
  frame only to the subscribing connections; the `session` heuristic ("a new session
  clears the old one") and its documented "dead viewer holds the gate" gap are gone.
- **Clients.** VS Code claims control on connect (politely; asks before forcing and
  tells the user when another client takes the seat); the HMI connects as an
  observer; `XiClient` / the Python `Client` learn `role` / `conn` and have
  `claimControl` / `claim_control`.

## Design decisions worth knowing

- **Seats do not auto-promote.** When the controller leaves the seat is free; an
  observer must `claim_control`. A flaky observer reconnect must never silently become
  the client allowed to change the line.
- **Connection ids are plain JSON numbers** in `$conn` (first key, so a client-supplied
  `$conn` is stripped first, so parser duplicate-key rules do not matter; client-sent
  `$conn*` exchange command names are refused). The `$conn_closed` plugin notice runs on
  a g_eng.inflight worker, not the WS poll thread (a long non-reentrant `process()`
  would otherwise stall every connection).
- **No dead-man changes were needed.** The backend's liveness heartbeat is written by
  the serving loop and never depended on a client; the only per-client bookkeeping
  (the `recent_errors` ring reset) now fires only when the *control* seat's holder
  leaves. The FE supervisor reads the health file, not a WS client.
- **Not on the inspection path.** All of this runs on the WS poll/writer threads.
  The one shared cost is the per-send registry lock + per-connection queue lock that
  replaced the single queue lock (both uncontended on the common 1-connection case).

## Deferred / not done

- `qa/qa_slow_consumer` phase 2 and `tests/fuzz` still assume "a 2nd connect only
  succeeds once the first is gone" (they use the connection slot as their signal).
  They keep passing but no longer *prove* the wedge drop through the slot; phase 2
  should watch the wedged socket itself get closed.
- No `connections` field in `status` / `get_health` yet (who is connected, who
  controls). Cheap to add if operators want it.
- A per-connection byte *soft* cap that drops frames (not the connection) for
  observers was not added: the existing hard cap (256 MiB per connection) applies to
  both seats.
- The Linux build of the server compiles the same code but `test_ws_multi_conn` is a
  Windows-only (raw Winsock client) test, like its siblings.

// A per-socket session id that every viewer on the socket shares. Multi-client backends
// key expose subscriptions by the connection itself ($conn, stamped by the core) and
// ignore `session`; it is still sent so a PRE-seat backend (where expose evicted the
// owners of an older session) keeps treating all viewers on this socket as one session.
const sessions = new WeakMap();
export const sessionOf = (c) => {
  const ws = c && c.ws;
  if (!ws) return "";
  let s = sessions.get(ws);
  if (!s) { s = "web-" + Math.random().toString(36).slice(2); sessions.set(ws, s); }
  return s;
};

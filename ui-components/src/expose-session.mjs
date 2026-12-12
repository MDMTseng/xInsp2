// Every viewer on a socket must share the session or expose evicts its peers.
const sessions = new WeakMap();
export const sessionOf = (c) => {
  const ws = c && c.ws;
  if (!ws) return "";
  let s = sessions.get(ws);
  if (!s) { s = "web-" + Math.random().toString(36).slice(2); sessions.set(ws, s); }
  return s;
};

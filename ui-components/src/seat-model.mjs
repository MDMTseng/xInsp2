//
// seat-model.mjs — the pure state model behind a viewer's "seat" indicator (the HMI
// header chip + "Take control" button). It mirrors the backend's multi-client seats
// (docs/reference/ws-protocol.md "Seats"): this connection is the CONTROLLER or an
// OBSERVER, and someone else may hold the control seat. No DOM, no socket — feed it
// the backend's `hello` / `control_changed` events and read `view(lang)`.
//
import { t } from "./step-i18n.mjs";

export class SeatModel {
  constructor() { this.reset(); }

  /** Forget everything (connection lost / not yet greeted). */
  reset() { this.conn = null; this.role = null; this.controller = 0; }

  /** Feed one backend `event` message ({type:"event", name, data}). Returns true if state changed. */
  onEvent(msg) {
    const d = (msg && msg.data) || {};
    const before = `${this.conn}|${this.role}|${this.controller}`;
    if (msg && msg.name === "hello" && typeof d.conn === "number") {
      this.conn = d.conn;
      this.role = d.role === "control" ? "control" : "observer";
      this.controller = typeof d.controller === "number" ? d.controller : (this.role === "control" ? d.conn : 0);
    } else if (msg && msg.name === "control_changed" && this.conn !== null && typeof d.controller === "number") {
      this.controller = d.controller;
      this.role = d.controller === this.conn ? "control" : "observer";
    }
    return before !== `${this.conn}|${this.role}|${this.controller}`;
  }

  /** Greeted by a backend that speaks seats (an older backend sends no conn/role). */
  get known() { return this.role !== null; }
  get isControl() { return this.role === "control"; }
  /** Another connection holds the seat — taking it needs force (and a confirmation). */
  get heldByOther() { return this.known && !this.isControl && this.controller !== 0; }
  /** Writes (set_param, run, commit, …) are refused by the backend. */
  get readOnly() { return this.known && !this.isControl; }
  /** Args for the claim_control command that takes the seat from the current state. */
  claimArgs() { return this.heldByOther ? { force: true } : {}; }

  /**
   * Everything the header needs, localized.
   * @returns {{visible:boolean, kind:"control"|"observer"|"unknown", label:string,
   *   button:boolean, buttonText:string, confirm:string|null, tooltip:string}}
   */
  view(lang) {
    if (!this.known) return { visible: false, kind: "unknown", label: "", button: false, buttonText: "", confirm: null, tooltip: "" };
    if (this.isControl) {
      return { visible: true, kind: "control", label: t(lang, "seat.control"), button: false,
               buttonText: "", confirm: null, tooltip: t(lang, "seat.tip.control") };
    }
    return { visible: true, kind: "observer", label: t(lang, "seat.observer"), button: true,
             buttonText: t(lang, "seat.take"),
             confirm: this.heldByOther ? t(lang, "seat.confirm") : null,
             tooltip: t(lang, "seat.tip.observer") };
  }
}

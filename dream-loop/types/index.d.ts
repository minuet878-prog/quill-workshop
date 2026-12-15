/**
 * Where the session stands in the loop.
 * - `none`: the app's own look, and the workshop waits offstage.
 * - `workshop`: Quill's Workshop is on.
 * - `closing`, `asleep`, `opening`: the workshop's session dreams, then wakes.
 * - `booting`, `bit`, `waking`, `dawn`: the session the development runs in.
 */
export type Phase =
  | 'none'
  | 'workshop'
  | 'closing'
  | 'asleep'
  | 'opening'
  | 'booting'
  | 'bit'
  | 'waking'
  | 'dawn'

/** The other session of the pair: who sent this one to sleep, or who has come back. */
export type Partner = { id: string; title: string }

declare module 'claude-code' {
  interface PluginState {
    'dream-loop': {
      phase: Phase
      partner: Partner
      isBack: boolean
    }
  }
}

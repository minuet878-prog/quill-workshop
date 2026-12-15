export type SpellName = 'potion' | 'find' | 'shape' | 'review' | 'story'

export type SceneName = 'idle' | SpellName

declare module 'claude-code' {
  interface PluginState {
    'quill-workshop': { scene: SceneName }
  }
}

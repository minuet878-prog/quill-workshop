export type SpellName = 'potion' | 'find' | 'shape' | 'review' | 'story'
export type SceneName = 'idle' | SpellName
export type MoodName = 'calm' | 'working' | 'error'

declare module 'claude-code' {
  interface PluginState {
    'quill-workshop': {
      scene: SceneName
      mood: MoodName
      activity: string
      barOpen: boolean
    }
  }
}

export type SpellName = 'potion' | 'find' | 'shape' | 'review' | 'story'
export type SceneName = 'idle' | SpellName
export type MoodName = 'calm' | 'working' | 'error'
export type EmoteName = 'none' | 'cat' | 'owl'

declare module 'claude-code' {
  interface PluginState {
    'quill-workshop': {
      scene: SceneName
      mood: MoodName
      emote: EmoteName
      activity: string
      quip: string
      petCount: number
      barOpen: boolean
    }
  }
}

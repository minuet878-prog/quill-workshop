export type SpellName = 'potion' | 'find' | 'shape' | 'review' | 'story'
export type EasterScene = 'coffee' | 'party' | 'bug'
export type SceneName = 'idle' | SpellName | EasterScene
export type MoodName = 'calm' | 'working' | 'overdrive' | 'error'
export type EmoteName = 'none' | 'cat' | 'cat_max' | 'owl' | 'owl_wizard' | 'quill'
export type SkyOverride = 'auto' | 'bloodmoon' | 'normal'

declare module 'claude-code' {
  interface PluginState {
    'quill-workshop': {
      scene: SceneName
      mood: MoodName
      emote: EmoteName
      sky: SkyOverride
      activity: string
      quip: string
      catPets: number
      owlPets: number
      beat: number
      combo: number
      errStreak: number
      fortuneIdx: number
      barOpen: boolean
      drawing: string
      knocks: number
    }
  }
}

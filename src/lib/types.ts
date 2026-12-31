import type { StoryDate } from './storyDate'
import type { FrameworkNotes } from './frameworks'

export type StoryStatus = 'raw' | 'polishing' | 'ready'

export interface Story extends StoryDate {
  id: string
  teamId: string
  title: string
  shortDescription: string
  fullStoryCopy: string

  // The 7H Heart Story, in order
  hook?: string
  humdrum?: string
  hope: string
  happenstance?: string
  hangup: string
  humanNature?: string
  heart: string

  // More H's
  handle: string
  hindsight: string
  humor?: string
  humility?: string
  hiddenHeroes?: string
  headspace?: string

  /** The framework picked for this story: one that comes with the app, or the id of one of the team's own */
  framework: string
  /** What's under each part of every framework but the 7H, whose answers have their own fields above */
  frameworkNotes: FrameworkNotes

  // Media
  audioPath?: string

  // Metadata
  status: StoryStatus
  tags: string[]
  mood?: string
  createdAt: string // ISO datetime
  updatedAt: string // ISO datetime
}

export type LeadH = 'hook' | 'humdrum' | 'hope' | 'happenstance' | 'hangup' | 'humanNature' | 'heart'
export type MoreH = 'handle' | 'hindsight' | 'humor' | 'humility' | 'hiddenHeroes' | 'headspace'
export type AllH = LeadH | MoreH

export interface HFrameworkItem {
  key: AllH
  label: string
  prompt: string
  line: string // Tailwind class, the color along its top
  optional?: boolean
}

/** What an editor hands over to be saved. */
export type StoryInput = Omit<Story, 'id' | 'teamId' | 'createdAt' | 'updatedAt'> & { audioBlob?: Blob }

export interface Team {
  id: string
  name: string
  created_at: string
}

export interface TeamMember {
  id: string
  team_id: string
  user_id: string
  role: string
  created_at: string
}

// Maps a Supabase row to our camelCase Story interface
export function rowToStory(row: Record<string, unknown>): Story {
  return {
    id: row.id as string,
    teamId: row.team_id as string,
    title: row.title as string,
    date: (row.date as string | null) ?? null,
    datePrecision: (row.date_precision as Story['datePrecision']) || 'day',
    dateMeans: (row.date_means as Story['dateMeans']) || 'happened',
    shortDescription: (row.short_description as string) || '',
    fullStoryCopy: (row.full_story_copy as string) || '',
    hope: (row.hope as string) || '',
    hangup: (row.hangup as string) || '',
    handle: (row.handle as string) || '',
    heart: (row.heart as string) || '',
    hindsight: (row.hindsight as string) || '',
    hook: row.hook as string | undefined,
    humor: row.humor as string | undefined,
    humility: row.humility as string | undefined,
    hiddenHeroes: row.hidden_heroes as string | undefined,
    humdrum: row.humdrum as string | undefined,
    headspace: row.headspace as string | undefined,
    happenstance: row.happenstance as string | undefined,
    humanNature: row.human_nature as string | undefined,
    framework: (row.framework as string) || '7h',
    frameworkNotes: (row.framework_notes as FrameworkNotes) || {},
    audioPath: row.audio_path as string | undefined,
    status: (row.status as StoryStatus) || 'raw',
    tags: (row.tags as string[]) || [],
    mood: row.mood as string | undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  }
}

// Maps our camelCase Story fields to snake_case for Supabase insert/update
export function storyToRow(story: Partial<Story> & { teamId: string }) {
  return {
    ...(story.id && { id: story.id }),
    team_id: story.teamId,
    ...(story.title !== undefined && { title: story.title }),
    ...(story.date !== undefined && { date: story.date }),
    ...(story.datePrecision !== undefined && { date_precision: story.datePrecision }),
    ...(story.dateMeans !== undefined && { date_means: story.dateMeans }),
    ...(story.status !== undefined && { status: story.status }),
    ...(story.shortDescription !== undefined && { short_description: story.shortDescription }),
    ...(story.fullStoryCopy !== undefined && { full_story_copy: story.fullStoryCopy }),
    ...(story.hope !== undefined && { hope: story.hope }),
    ...(story.hangup !== undefined && { hangup: story.hangup }),
    ...(story.handle !== undefined && { handle: story.handle }),
    ...(story.heart !== undefined && { heart: story.heart }),
    ...(story.hindsight !== undefined && { hindsight: story.hindsight }),
    ...(story.hook !== undefined && { hook: story.hook || null }),
    ...(story.humor !== undefined && { humor: story.humor || null }),
    ...(story.humility !== undefined && { humility: story.humility || null }),
    ...(story.hiddenHeroes !== undefined && { hidden_heroes: story.hiddenHeroes || null }),
    ...(story.humdrum !== undefined && { humdrum: story.humdrum || null }),
    ...(story.headspace !== undefined && { headspace: story.headspace || null }),
    ...(story.happenstance !== undefined && { happenstance: story.happenstance || null }),
    ...(story.humanNature !== undefined && { human_nature: story.humanNature || null }),
    ...(story.framework !== undefined && { framework: story.framework }),
    ...(story.frameworkNotes !== undefined && { framework_notes: story.frameworkNotes }),
    ...(story.audioPath !== undefined && { audio_path: story.audioPath || null }),
    ...(story.tags !== undefined && { tags: story.tags }),
    ...(story.mood !== undefined && { mood: story.mood || null }),
  }
}

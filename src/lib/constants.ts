import type { HFrameworkItem, StoryStatus } from './types'

/** Enrika's published 7H Heart Story, in its order. It leads everywhere. */
export const LEAD_H_ITEMS: HFrameworkItem[] = [
  { key: 'hook', label: 'Hook', prompt: 'What first line would make someone lean in?', line: 'bg-h-1', optional: true },
  { key: 'humdrum', label: 'Humdrum habit', prompt: 'What was a normal day like, before it all began?', line: 'bg-h-2' },
  { key: 'hope', label: 'Hope', prompt: 'What were you hoping for?', line: 'bg-h-3' },
  { key: 'happenstance', label: 'Happenstance', prompt: 'What unexpected thing happened?', line: 'bg-h-4' },
  { key: 'hangup', label: 'Hangup', prompt: 'What stood in the way?', line: 'bg-h-1' },
  { key: 'humanNature', label: 'Human nature and happening', prompt: 'What fear or flaw got in your way? Then what did you do?', line: 'bg-h-2' },
  { key: 'heart', label: 'Heart of the matter', prompt: 'What was underneath it all? Why would it matter to the person listening?', line: 'bg-h-3', optional: true },
]

/** The other H's. They stay in a fold, with everything already written under them. */
export const MORE_H_ITEMS: HFrameworkItem[] = [
  { key: 'handle', label: 'Handle', prompt: "How'd you handle it? What did you do?", line: 'bg-h-4' },
  { key: 'hindsight', label: 'Hindsight', prompt: 'Looking back, what did you learn?', line: 'bg-h-1' },
  { key: 'humor', label: 'Humor', prompt: 'Was there something funny, ironic, or absurd about it?', line: 'bg-h-2' },
  { key: 'humility', label: 'Humility', prompt: "What humbled you? What reminded you that you don't have it all figured out?", line: 'bg-h-3' },
  { key: 'hiddenHeroes', label: 'Hidden heroes', prompt: "Who showed up for you that you didn't expect? Who deserves credit?", line: 'bg-h-4' },
  { key: 'headspace', label: 'Headspace', prompt: 'Where was your mind?', line: 'bg-h-1' },
]

export const ALL_H_ITEMS: HFrameworkItem[] = [...LEAD_H_ITEMS, ...MORE_H_ITEMS]

export const STATUSES: { key: StoryStatus; label: string }[] = [
  { key: 'raw', label: 'Raw' },
  { key: 'polishing', label: 'Polishing' },
  { key: 'ready', label: 'Ready' },
]
/** In a list, "Ready" says what for. */
export const statusName = (key: StoryStatus) => (key === 'ready' ? 'Ready to tell' : STATUSES.find((s) => s.key === key)!.label)

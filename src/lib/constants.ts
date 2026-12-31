import type { HFrameworkItem, StoryStatus } from './types'

/** Enrika's published 7H Heart Story, in its order. It leads everywhere. */
export const LEAD_H_ITEMS: HFrameworkItem[] = [
  { key: 'hook', label: 'Hook', prompt: 'What first line would make someone lean in?', surface: 'bg-surface-peach', optional: true },
  { key: 'humdrum', label: 'Humdrum habit', prompt: 'What was a normal day like, before it all began?', surface: 'bg-surface-beige' },
  { key: 'hope', label: 'Hope', prompt: 'What were you hoping for?', surface: 'bg-surface-mint' },
  { key: 'happenstance', label: 'Happenstance', prompt: 'What unexpected thing happened?', surface: 'bg-surface-blue' },
  { key: 'hangup', label: 'Hangup', prompt: 'What stood in the way?', surface: 'bg-surface-pink' },
  { key: 'humanNature', label: 'Human nature and happening', prompt: 'What fear or flaw got in your way? Then what did you do?', surface: 'bg-cat-gold' },
  { key: 'heart', label: 'Heart of the matter', prompt: 'What was underneath it all? Why would it matter to the person listening?', surface: 'bg-surface-lavender', optional: true },
]

/** The other H's. They stay in a fold, with everything already written under them. */
export const MORE_H_ITEMS: HFrameworkItem[] = [
  { key: 'handle', label: 'Handle', prompt: "How'd you handle it? What did you do?", surface: 'bg-bg-cream-light' },
  { key: 'hindsight', label: 'Hindsight', prompt: 'Looking back, what did you learn?', surface: 'bg-bg-cream-light' },
  { key: 'humor', label: 'Humor', prompt: 'Was there something funny, ironic, or absurd about it?', surface: 'bg-bg-cream-light' },
  { key: 'humility', label: 'Humility', prompt: "What humbled you? What reminded you that you don't have it all figured out?", surface: 'bg-bg-cream-light' },
  { key: 'hiddenHeroes', label: 'Hidden heroes', prompt: "Who showed up for you that you didn't expect? Who deserves credit?", surface: 'bg-bg-cream-light' },
  { key: 'headspace', label: 'Headspace', prompt: 'Where was your mind?', surface: 'bg-bg-cream-light' },
]

export const ALL_H_ITEMS: HFrameworkItem[] = [...LEAD_H_ITEMS, ...MORE_H_ITEMS]

export const STATUSES: { key: StoryStatus; label: string; hint: string }[] = [
  { key: 'raw', label: 'Raw', hint: 'Just caught' },
  { key: 'polishing', label: 'Polishing', hint: 'Taking shape' },
  { key: 'ready', label: 'Ready', hint: 'For a story moment' },
]

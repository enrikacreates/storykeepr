import { LEAD_H_ITEMS } from './constants'

/** One step to write about, or one tip to check. The key never changes, so renaming a part keeps what's under it. */
export interface FrameworkPart { key: string; name: string; ask: string; optional?: boolean }

export type FrameworkKind = 'steps' | 'tips'

export interface Framework {
  id: string
  name: string
  /** Whose thinking it is */
  credit: string
  about: string
  kind: FrameworkKind
  parts: FrameworkPart[]
  /** One of the team's own, so it can be changed */
  own?: boolean
}

export const SEVEN_H = '7h'

/**
 * The ones that come with StoryKeepr. The 7H is Enrika's. The rest are
 * other people's thinking: credited, and in our own words. Keep it that way,
 * this repository is public.
 */
export const BUILT_IN: Framework[] = [
  {
    id: SEVEN_H,
    name: '7H Heart Story',
    credit: "Enrika's own",
    about: 'Seven H’s that carry a story from an ordinary day to the heart of the matter.',
    kind: 'steps',
    parts: LEAD_H_ITEMS.map(({ key, label, prompt, optional }) => ({ key, name: label, ask: prompt, optional })),
  },
  {
    id: '5c',
    name: "The 5 C's",
    credit: 'From Bernadette Jiwa, Story Skills Workshop',
    about: 'The bones of a story: a world, a spark, a problem, a turn, and what it all led to.',
    kind: 'steps',
    parts: [
      { key: 'context', name: 'Context', ask: 'Whose story is it, and what was their world like before?' },
      { key: 'catalyst', name: 'Catalyst', ask: 'What happened that meant things couldn’t stay the same?' },
      { key: 'complication', name: 'Complication', ask: 'What got in the way, and what choice did it force?' },
      { key: 'change', name: 'Change', ask: 'Which way did they go, and what shifted in them?' },
      { key: 'consequence', name: 'Consequence', ask: 'How did it turn out, and what do they see differently now?' },
    ],
  },
  {
    id: 'storyworthy',
    name: 'Storyworthy tips',
    credit: 'After Matthew Dicks’s book Storyworthy, in our own words',
    about: 'Ten things to check once a story is down, to make it one people lean in for.',
    kind: 'tips',
    parts: [
      { key: 'moment', name: 'The five-second moment', ask: 'Can you point to the few seconds when something in you changed?' },
      { key: 'opposite', name: 'Start at the opposite', ask: 'Does it open with you far from where you end up?' },
      { key: 'motion', name: 'Open in motion', ask: 'Are you somewhere, already doing something, in the first line?' },
      { key: 'stakes', name: 'Something to worry about', ask: 'Do we know early what you want, and what could go wrong?' },
      { key: 'plan', name: 'Tell us the plan', ask: 'Do we hear what you hoped would happen before it falls apart?' },
      { key: 'butso', name: 'But and so', ask: 'Does each part turn or cause the next, more than "and then"?' },
      { key: 'slow', name: 'Slow down at the best part', ask: 'Do you make us wait a little, right before the moment?' },
      { key: 'cut', name: 'Leave out, don’t make up', ask: 'Is everything true, and everything we don’t need gone?' },
      { key: 'hype', name: 'No big promises', ask: 'Does it start without telling us how funny or wild it will be?' },
      { key: 'dinner', name: 'The dinner test', ask: 'Would you tell it this way to a friend over dinner?' },
    ],
  },
  {
    id: 'science',
    name: 'The Science of Storytelling',
    credit: 'After Will Storr’s book, in our own words',
    about: 'For a story about who you were. It starts with something you believed, and follows what shook it.',
    kind: 'steps',
    parts: [
      { key: 'belief', name: 'What you believed', ask: 'What did you think was true, about yourself or the world, that wasn’t quite?' },
      { key: 'roots', name: 'Where it came from', ask: 'When did you learn to see it that way?', optional: true },
      { key: 'spark', name: 'The unexpected change', ask: 'What happened that first made you doubt it?' },
      { key: 'grip', name: 'How you held on', ask: 'What did you do to keep believing it anyway, and what did that cost?' },
      { key: 'who', name: 'Who are you, really?', ask: 'When did you have to choose between the old you and a new one?' },
      { key: 'after', name: 'What you know now', ask: 'What do you believe today in its place?' },
    ],
  },
  {
    id: 'aloud',
    name: 'Improving Your Storytelling',
    credit: 'After Doug Lipman’s book, in our own words',
    about: 'For telling it out loud: what it means to you, what you picture, and who’s listening.',
    kind: 'tips',
    parts: [
      { key: 'most', name: 'The most important thing', ask: 'Can you say in one line what matters most to you in this story?' },
      { key: 'serves', name: 'Everything serves it', ask: 'Does each part help that one thing, or pull away from it?' },
      { key: 'picture', name: 'See it first', ask: 'Can you picture each scene yourself, with its sounds and how it felt in your body?' },
      { key: 'informal', name: 'Tell it often, loosely', ask: 'Have you told it to a few people in passing, and noticed where they leaned in?' },
      { key: 'words', name: 'Know it, don’t recite it', ask: 'Do you know the order of what happens, and only the lines that have to be exact?' },
      { key: 'pause', name: 'Leave room', ask: 'Have you marked where to stop and let them picture it?' },
      { key: 'people', name: 'Who’s listening', ask: 'Do you know what this story could give the people in front of you?' },
      { key: 'ready', name: 'Ready to share', ask: 'Have you made enough peace with it that you’re giving it, not needing something back?' },
    ],
  },
  {
    id: 'curious',
    name: 'Story Is a State of Mind',
    credit: 'After Sarah Selecky’s book, in our own words',
    about: 'For the very beginning. Slow down and notice first, and let the shape come later.',
    kind: 'steps',
    parts: [
      { key: 'notice', name: 'Notice', ask: 'What ten plain things do you notice in that moment? Just list them, no explaining.' },
      { key: 'body', name: 'Feel', ask: 'Where does this story sit in your body when you think of it?' },
      { key: 'wonder', name: 'Wonder', ask: 'What are you still curious about?' },
      { key: 'surprise', name: 'Follow', ask: 'What came up that you didn’t expect? Stay with that a little longer.' },
      { key: 'careful', name: 'The careful voice', ask: 'What is the doubting voice trying to protect you from?', optional: true },
      { key: 'open', name: 'Leave some open', ask: 'What could you leave unexplained?', optional: true },
    ],
  },
  {
    id: 'three',
    name: 'Three Story Method',
    credit: 'After J. Thorn and Zach Bohannon’s book, in our own words',
    about: 'One moment, or a whole story, in three beats. Made for fiction, and just as good for a true scene.',
    kind: 'steps',
    parts: [
      { key: 'conflict', name: 'Conflict', ask: 'What came along that you couldn’t ignore?' },
      { key: 'choice', name: 'Choice', ask: 'What did you have to choose between, and why was it hard?' },
      { key: 'consequence', name: 'Consequence', ask: 'What did your choice set off?' },
    ],
  },
  {
    id: 'spine',
    name: 'The Story Spine',
    credit: 'From Kenn Adams',
    about: 'Six openings to finish. The quickest way to find the bones of a story.',
    kind: 'steps',
    parts: [
      { key: 'once', name: 'Once upon a time', ask: 'Who was it, and where?' },
      { key: 'every', name: 'Every day', ask: 'What did an ordinary day look like?' },
      { key: 'one', name: 'But one day', ask: 'What broke the routine?' },
      { key: 'because', name: 'Because of that', ask: 'What did that lead to? And what did that lead to?' },
      { key: 'until', name: 'Until finally', ask: 'What was the moment it all came to?' },
      { key: 'since', name: 'And ever since then', ask: 'What’s been different from that day on?' },
    ],
  },
  {
    id: 'circle',
    name: 'The Story Circle',
    credit: 'From Dan Harmon, in our own words',
    about: 'Out of the ordinary and home again, changed. Good for journeys and big leaps.',
    kind: 'steps',
    parts: [
      { key: 'you', name: 'You', ask: 'Where were you comfortable?' },
      { key: 'need', name: 'Need', ask: 'What did you want badly enough to move?' },
      { key: 'go', name: 'Go', ask: 'When did you step into something unfamiliar?' },
      { key: 'search', name: 'Search', ask: 'What did you have to learn or get used to there?' },
      { key: 'find', name: 'Find', ask: 'Did you get what you wanted? What was it like?' },
      { key: 'take', name: 'Take', ask: 'What did it cost you?' },
      { key: 'return', name: 'Return', ask: 'How did you come back?' },
      { key: 'change', name: 'Change', ask: 'What was different about you once you were home?' },
    ],
  },
  {
    id: 'abt',
    name: 'And, But, Therefore',
    credit: 'From Randy Olson, in our own words',
    about: 'The whole story in three lines. Good for a short one, or for finding the point of a long one.',
    kind: 'steps',
    parts: [
      { key: 'and', name: 'And', ask: 'What was true, and what else was true with it?' },
      { key: 'but', name: 'But', ask: 'What got in the way of that?' },
      { key: 'therefore', name: 'Therefore', ask: 'So what happened, or what did you do?' },
    ],
  },
]

/** The line along the top of each part, going round the four H colors */
export const partLine = (i: number) => ['bg-h-1', 'bg-h-2', 'bg-h-3', 'bg-h-4'][i % 4]

/** What's written, or checked, under each part: { frameworkId: { partKey: words } } */
export type FrameworkNotes = Record<string, Record<string, string>>

export const CHECKED = 'yes'

export function rowToFramework(row: Record<string, unknown>): Framework {
  return {
    id: row.id as string,
    name: row.name as string,
    credit: (row.credit as string) || '',
    about: (row.about as string) || '',
    kind: row.kind as FrameworkKind,
    parts: (row.parts as FrameworkPart[]) || [],
    own: true,
  }
}

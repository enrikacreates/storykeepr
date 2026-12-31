/** Six made-up stories. None of them is anyone's. */
export const TEAM = 'test-team'
const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()
const story = (id: string, days: number, more: object) => ({
  id, team_id: TEAM, short_description: '', full_story_copy: '', hope: '', hangup: '', handle: '', heart: '', hindsight: '',
  hook: null, humor: null, humility: null, hidden_heroes: null, humdrum: null, headspace: null, happenstance: null, human_nature: null,
  audio_path: null, tags: [], mood: null, date: null, date_precision: 'day', date_means: 'happened', status: 'raw', framework: '7h', framework_notes: {},
  created_at: ago(days), updated_at: ago(days), ...more,
})

export const SAMPLES = [
  story('umbrella', 0, {
    title: 'The umbrella nobody claimed', short_description: 'Everybody looked at it. Nobody touched it.', date: '2026-12-30', tags: ['small kindness'], status: 'polishing', mood: 'hopeful',
    full_story_copy: "I ride the same bus every Tuesday. Same seat, window side. This week it was pouring and I had left my coat at home, so all I wanted was to get to my door dry.\n\nThe red umbrella was still hanging on the rail. It has been there for a month. Everybody looked at it. Nobody touched it.\n\nAt my stop I finally asked the driver. \"It's been waiting for somebody to need it,\" he said.\n\nI walked home dry. The next morning I hung it back on the rail.",
    humdrum: 'I ride the same bus every Tuesday.', hope: 'All I wanted was to get to my door dry.', happenstance: 'The red umbrella was still hanging on the rail.', hangup: 'Everybody looked at it. Nobody touched it.', human_nature: 'At my stop I finally asked the driver.',
  }),
  story('cake', 40, {
    title: 'The cake with the wrong name', date: '2026-11-14', tags: ['laughing at myself', 'kitchen'], status: 'ready', mood: 'silly',
    short_description: 'The bakery box opens, and it says Happy Retirement, Phil.',
    full_story_copy: "I had one job for the party, and it was the cake.\n\nI ordered it a week early. I called twice. I drove it across town at twenty miles an hour with one hand on the box, like it was asleep.\n\nThen everybody gathered, somebody dimmed the lights, and I lifted the lid. In beautiful blue letters it said Happy Retirement, Phil.\n\nNobody in the room was named Phil. Nobody in the room was retiring. My niece was turning nine.\n\nI wanted to put the lid back on and start the day over. Then my niece leaned in, read it out loud, and said, \"Well, I have worked very hard.\"\n\nWe sang to Phil. She blew out the candles for him. And every year since, somebody in that kitchen lifts a glass to Phil and hopes he's enjoying the time off.",
    hook: 'Nobody in the room was named Phil.', hope: 'To get one thing exactly right.', happenstance: "The box had somebody else's name on it.", hangup: 'I wanted to put the lid back on.', heart: 'The mistake is the part we kept.', humor: 'Well, I have worked very hard.',
    framework: 'storyworthy', framework_notes: { storyworthy: { opposite: 'yes', stakes: 'yes', plan: 'yes', slow: 'yes' } },
  }),
  story('bus14', 9, {
    title: 'Bus 14 in the rain', short_description: 'I asked the wrong driver the right question.', date: '2023-03-08', date_means: 'written', tags: ['asking for help'], status: 'polishing',
    full_story_copy: "I had been in the city for three days and I was too proud to say I was lost.\n\nBus 14 came. I got on because it was dry. I sat behind the driver and watched the streets get less and less familiar, and I said nothing. Twenty minutes. Forty. People got off with their groceries until it was only me.\n\nAt the last stop he turned off the engine, looked in the mirror and said, \"Where were you trying to go?\"\n\nI told him. He laughed, not at me. He said it was four blocks from where I got on.\n\nThen he poured me half his coffee and drove me back.",
    humdrum: 'Three days in a new city.', hope: 'To look like I knew where I was going.', hangup: 'I was too proud to say I was lost.',
    framework: '5c', framework_notes: { '5c': { context: 'Three days in a new city, and too proud to say I was lost.', catalyst: 'Bus 14 came, and I got on because it was dry.', complication: 'The streets got less familiar, and I said nothing.' } },
  }),
  story('ladder', 9, {
    title: 'The ladder I borrowed for a year', short_description: "It started at the neighbor's door.", date: '2021-05-01', date_precision: 'month', date_means: 'written', tags: ['asking for help', 'neighbors'], status: 'ready',
    full_story_copy: "My neighbor lent me his ladder in the spring, for one afternoon.\n\nI meant to bring it back that night. Then it was dark. Then it was the weekend. Then so much time had passed that bringing it back meant explaining, so I started parking around the corner.\n\nA year of that. A whole year of waving fast.\n\nOne morning he knocked. I opened the door with my apology ready, all of it at once.\n\nHe held up his hands. \"I only came to ask,\" he said, \"if you could help me clean my gutters. You're the one with the ladder.\"",
    hook: 'I spent a year hiding from a man over a ladder.', hope: 'To give it back before it got strange.', hangup: 'The longer I waited, the more I had to explain.', human_nature: 'I was afraid of one awkward minute, so I took a year of them.', heart: "Most people aren't keeping the list you think they are.",
    handle: 'I hid. Then I held one end of the ladder.', hindsight: 'Knock early.',
  }),
  story('pancakes', 60, {
    title: 'Eleven burnt pancakes', short_description: 'The smoke alarm knew before I did.', date: '2019-01-01', date_precision: 'year', tags: ['laughing at myself', 'kitchen'], status: 'ready',
    full_story_copy: "I told the whole street I was making breakfast.\n\nThe first pancake burned. That's normal, everyone says so. The second burned. By the sixth I had opened every window. By the eleventh the smoke alarm was singing, and so was the one next door.\n\nThat's how the whole street came out in their slippers. Somebody brought eggs. Somebody brought oranges. Nobody ate a pancake.\n\nIt's still the best breakfast I ever made.",
    hope: 'To feed everybody.', happenstance: "The alarm next door went off too.", heart: 'They came for the smoke and stayed for each other.',
  }),
  story('map', 9, {
    title: 'The map drawn on a napkin', short_description: 'Somebody drew me the way, by hand.', date_precision: 'none', tags: ['starting over'],
    full_story_copy: "She drew it with a borrowed pen. The river, the church, the hill with the bad knee, as she called it, because hers always hurt there.\n\n\"You won't need it after a week,\" she said.\n\nI've had it in my wallet ever since.",
  }),
]

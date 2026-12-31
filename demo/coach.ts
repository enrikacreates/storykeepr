/**
 * Stands in for Lorna on the test page. These questions were written ahead for
 * the made-up stories. Nothing is sent to Claude and nothing is spent.
 */
interface Ask { storyId: string; framework: { id: string; parts: { key: string; name: string; ask: string; answer: string }[] } }
interface Said { working: string; questions: { part: string; question: string }[] }

const READY: Record<string, Said> = {
  'umbrella 7h': {
    working: 'The umbrella has been hanging there for a month and "nobody touched it". That one line makes us want to know why, and it’s already doing the work.',
    questions: [
      { part: 'heart', question: 'You hung it back on the rail the next morning. What did you want the next person to feel when they saw it?' },
      { part: 'humanNature', question: 'It took you until your stop to ask the driver. What were you telling yourself on the way there?' },
      { part: 'hook', question: 'If you told this to a friend on the phone, what would be the first thing out of your mouth?' },
    ],
  },
  'umbrella 5c': {
    working: 'The driver’s answer turns the whole story: the umbrella wasn’t lost, it was "waiting for somebody to need it".',
    questions: [
      { part: 'change', question: 'What was different in you between looking at the umbrella and asking about it?' },
      { part: 'consequence', question: 'When you ride that bus now, what do you notice that you didn’t before?' },
      { part: 'context', question: 'What kind of day had it been before you got on?' },
    ],
  },
  'umbrella storyworthy': {
    working: 'You want one small thing, to get home dry, and we know it early. That gives us something to hope for.',
    questions: [
      { part: 'moment', question: 'Was it the driver’s words that changed something, or picking up the umbrella? Which few seconds do you still see?' },
      { part: 'slow', question: 'What could you hear and see in the second before you asked him?' },
    ],
  },
  'bus14 5c': {
    working: 'Staying quiet while everybody else gets off with their groceries is a lovely way to let us feel how alone you were.',
    questions: [
      { part: 'change', question: 'What did it cost you to finally tell the driver where you were going?' },
      { part: 'consequence', question: 'What do you do now, when you’re lost, that you didn’t do then?' },
    ],
  },
}

export function sampleReply({ storyId, framework }: Ask): Said {
  const ready = READY[`${storyId} ${framework.id}`]
  if (ready) return { ...ready, working: `Sample answer. ${ready.working}` }
  const left = framework.parts.filter((p) => !p.answer.trim())
  return {
    working: 'Sample answer. The real Lorna will point at something in your own story here.',
    questions: (left.length ? left : framework.parts).slice(0, 2).map((p) => ({ part: p.key, question: p.ask })),
  }
}

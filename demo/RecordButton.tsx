/** The test page can't use the microphone, so it says so in place of the button. */
export function RecordButton({ small }: { small?: boolean }) {
  if (small) return null
  return <p className="text-graphite">Recording works in the app. This test page can't use your microphone.</p>
}

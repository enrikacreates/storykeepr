/** Shown when a save didn't go through. The words stay in the editor. */
export function NotSaved() {
  return (
    <p role="alert" className="mt-3 text-center text-caption font-semibold text-error">
      That didn't save. Your words are still here, so try again.
    </p>
  )
}

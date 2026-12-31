import { useEffect } from 'react'

let opened = false

/** Name the browser tab for this page. After the first page, start the keyboard and a screen reader at its top. */
export function usePage(name?: string) {
  useEffect(() => {
    document.title = name ? `${name} · StoryKeepr` : 'StoryKeepr'
  }, [name])

  useEffect(() => {
    const main = document.querySelector<HTMLElement>('main')
    if (opened && main && document.activeElement === document.body) {
      main.tabIndex = -1
      main.focus({ preventScroll: true })
    }
    opened = true
  }, [])
}

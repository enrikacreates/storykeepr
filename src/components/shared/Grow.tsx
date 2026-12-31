import { useLayoutEffect, useRef, type ComponentProps } from 'react'

/** A textarea as tall as what's written in it, so the page scrolls and the field never does. */
export function Grow(props: Omit<ComponentProps<'textarea'>, 'ref'>) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useLayoutEffect(() => {
    const el = ref.current!
    const fit = () => {
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`
    }
    fit()
    // Narrower means more lines, and the reading font can arrive late
    let width = el.offsetWidth
    const watch = new ResizeObserver(() => {
      if (el.offsetWidth === width) return
      width = el.offsetWidth
      requestAnimationFrame(fit)
    })
    watch.observe(el)
    document.fonts?.addEventListener('loadingdone', fit)
    return () => {
      watch.disconnect()
      document.fonts?.removeEventListener('loadingdone', fit)
    }
  }, [props.value])

  return <textarea rows={1} {...props} ref={ref} />
}

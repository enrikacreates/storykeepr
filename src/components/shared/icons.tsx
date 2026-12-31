/** Every icon, drawn thin to sit with the serif. They take the color of the words around them. */
const line = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

/** StoryKeepr's mark: an open book */
export const Book = () => (
  <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true" className="shrink-0 text-title">
    <path fill="currentColor" d="M13.2 4.6C10.6 2.2 6.4 1.4 1 2v17.2c5.2-.5 9.3.3 12.2 2.6zM14.8 4.6C17.4 2.2 21.6 1.4 27 2v17.2c-5.2-.5-9.3.3-12.2 2.6z" />
  </svg>
)
export const Chevron = ({ size = 16, up = false }: { size?: number; up?: boolean }) => (
  <svg {...line} width={size} height={(size * 9) / 16} viewBox="0 0 14 8" strokeWidth={size > 12 ? 1.3 : 1.8} className="shrink-0">
    <path d={up ? 'M1 7L7 1l6 6' : 'M1 1l6 6 6-6'} />
  </svg>
)
export const Arrow = ({ size = 20 }: { size?: number }) => (
  <svg {...line} width={size} height={size / 2} viewBox="0 0 28 14" strokeWidth="1.5" className="shrink-0"><path d="M1 7h25M20 1l6 6-6 6" /></svg>
)
export const Back = () => (
  <svg {...line} width="20" height="12" viewBox="0 0 20 12" strokeWidth="1.5" className="shrink-0"><path d="M19 6H2M7 1L2 6l5 5" /></svg>
)
export const Mic = ({ size = 16 }: { size?: number }) => (
  <svg {...line} width={size} height={size} viewBox="0 0 16 16" strokeWidth="1.2" className="shrink-0">
    <path d="M8 1.8a2 2 0 0 0-2 2v3.4a2 2 0 0 0 4 0V3.8a2 2 0 0 0-2-2ZM3.8 7.2a4.2 4.2 0 0 0 8.4 0M8 11.4v2.8" />
  </svg>
)
export const Stop = () => <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0"><rect x="4" y="4" width="8" height="8" rx="1.5" fill="currentColor" /></svg>
export const Heart = () => (
  <svg {...line} width="16" height="16" viewBox="0 0 16 16" strokeWidth="1.2" className="shrink-0">
    <path d="M8 13.4C4.6 11 2 8.9 2 6.2c0-1.8 1.4-3.1 3-3.1 1.2 0 2.3.7 3 1.9.7-1.200 1.800-1.900 3-1.900 1.600 0 3 1.300 3 3.100 0 2.700-2.600 4.800-6 7.200Z" />
  </svg>
)
export const Close = ({ size = 18 }: { size?: number }) => (
  <svg {...line} width={size} height={size} viewBox="0 0 12 12" strokeWidth={size > 12 ? 0.9 : 1.6} className="shrink-0"><path d="M1.500 1.500l9 9M10.500 1.500l-9 9" /></svg>
)
export const Check = () => (
  <svg {...line} width="10" height="8" viewBox="0 0 10 8" strokeWidth="1.6" className="shrink-0"><path d="M1 4.200l2.600 2.600L9 1.200" /></svg>
)
export const Plus = () => (
  <svg {...line} width="14" height="14" viewBox="0 0 14 14" strokeWidth="1.4" className="shrink-0"><path d="M7 1v12M1 7h12" /></svg>
)

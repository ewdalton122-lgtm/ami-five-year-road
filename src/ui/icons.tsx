const P: Record<string, string> = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  road: 'M8 3 4 21M16 3l4 18M12 4v3M12 10v4M12 17v3',
  marker: 'M8 2h8v13H8zM12 15v7M10 6h4M10 9.5h4',
  core: 'M7 4h10v16H7zM7 8h10M7 12h10M7 16h10M10 2h4v2h-4z',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
  cert: 'M5 3h14v12H5zM8 7h8M8 10h5M10 15l-2 6 4-2 4 2-2-6',
  scale: 'M3 17h18v3H3zM5 17V9h14v8M9 9V5h6v4M12 2v3',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  sound: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
  mute: 'M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6',
  present: 'M3 4h18v12H3zM8 20h8M12 16v4M10 8l4 2-4 2z',
  play: 'M7 4l13 8-13 8z',
  pause: 'M7 4h4v16H7zM13 4h4v16h-4z',
  check: 'M4 12l5 5L20 6',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  back: 'M20 12H5M11 6l-6 6 6 6',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  print: 'M6 9V3h12v6M6 17H3v-7h18v7h-3M7 14h10v7H7z',
  reset: 'M4 4v6h6M20 12a8 8 0 1 1-2.3-5.6L20 9',
  spark: 'M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  mic: 'M9 3h6v10a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3',
  truck: 'M2 7h11v9H2zM13 10h5l3 3v3h-8M6 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7z',
  link: 'M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1',
}
export function Icon({ n, s = 20, w = 2 }: { n: string; s?: number; w?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[n] || P.spark} />
    </svg>
  )
}

/** The logo glyph: a map pin in a hat. Keep in sync with public/favicon.svg. */
export function SpyMark({ size }: { size: number }) {
  return (
    <svg className="spy-mark" width={size} height={size} viewBox="8 6 48 52" aria-hidden="true">
      <path
        fill="currentColor"
        d="M15.5 29.5a16.5 16.5 0 0 0 1.8 10.2C20.4 46 27 52.6 30.3 56.3a2.3 2.3 0 0 0 3.4 0C37 52.6 43.6 46 46.7 39.7a16.5 16.5 0 0 0 1.8-10.2z"
      />
      <path
        fill="currentColor"
        d="M20.5 19.5 22.6 10.6C23.3 7.7 26 6.6 28.5 7.7L32 9.2 35.5 7.7C38 6.6 40.7 7.7 41.4 10.6L43.5 19.5H52a3.25 3.25 0 0 1 0 6.5H12a3.25 3.25 0 0 1 0-6.5z"
      />
      <circle className="spy-mark__dot" cx="32" cy="37" r="6.2" />
    </svg>
  );
}

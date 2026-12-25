/** The Gambian flag, drawn inline: works offline, and on devices without flag emoji. */
export function Flag({ height = 24 }: { height?: number }) {
  return (
    <svg className="flag" viewBox="0 0 27 18" width={height * 1.5} height={height} aria-hidden="true" focusable="false">
      <path fill="#fff" d="M0 0h27v18H0z" />
      <path fill="#ce1126" d="M0 0h27v6H0z" />
      <path fill="#0c1c8c" d="M0 7h27v4H0z" />
      <path fill="#3a7728" d="M0 12h27v6H0z" />
    </svg>
  );
}

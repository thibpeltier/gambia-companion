import { marked } from 'marked';
import { useMemo } from 'react';

/** Renders our own guide markdown. Content is authored in this repo, not by users. */
export function Markdown({ source }: { source: string }) {
  const html = useMemo(() => marked.parse(source, { async: false, gfm: true }), [source]);
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

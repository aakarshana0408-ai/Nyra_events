"use client";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="not-found container"><p className="eyebrow">Something interrupted the moment</p><h1>Let’s try that again.</h1><p>The page could not load. Please try once more.</p><button className="button button-wine" onClick={reset}>Try again</button></section>;
}

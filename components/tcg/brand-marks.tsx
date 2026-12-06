/**
 * The two marks the headline is interrupted by.
 *
 * FLAGGED, D03. The rule is Lucide for iconography, and these are not Lucide
 * and could not be: they are the wordless marks of two named products, and the
 * sentence is making a claim about those two products specifically. A generic
 * glyph would say "search" and "chat" — which is the one thing the line must
 * NOT say, because being found in ChatGPT and being found in Google are the
 * claim, not an illustration of it. They join the maple leaf as the build's
 * declared exceptions.
 *
 * They are drawn, not fetched: no network request, no third-party script, and
 * they take the type's own size (`1em`) so they ride the line rather than sit
 * beside it. Both are `aria-hidden`; the headline carries the words.
 *
 * Trademarks belong to OpenAI and to Google respectively, and are used here to
 * name the services, which is what the sentence is about.
 */

/** OpenAI's knot. One path, in the page's ink. */
export function ChatGptMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`brand-mark brand-mark--gpt ${className}`.trim()}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .75 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.52 2.9A5.98 5.98 0 0 0 13.26 24a6.05 6.05 0 0 0 5.77-4.21 5.98 5.98 0 0 0 4-2.9 6.05 6.05 0 0 0-.75-7.07Zm-9.02 12.6a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.79.79 0 0 0 .39-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.49 4.5ZM3.6 18.3a4.47 4.47 0 0 1-.54-3.01l.14.09 4.78 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06L9.74 19.95a4.5 4.5 0 0 1-6.14-1.64ZM2.34 7.9a4.48 4.48 0 0 1 2.34-1.97v5.68a.77.77 0 0 0 .38.67l5.81 3.35-2.02 1.17a.07.07 0 0 1-.07 0L3.95 14.0a4.5 4.5 0 0 1-1.61-6.1Zm16.6 3.86-5.84-3.4L15.1 7.2a.07.07 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.67a.79.79 0 0 0-.39-.67Zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.42 9.24V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.49 4.49 0 0 1 6.67 4.65ZM8.32 12.87 6.3 11.7a.08.08 0 0 1-.04-.06V6.08a4.49 4.49 0 0 1 7.36-3.45l-.14.08L8.7 5.47a.79.79 0 0 0-.39.68ZM9.42 10.5 12.02 9l2.6 1.5v3l-2.6 1.5-2.6-1.5Z"
      />
    </svg>
  );
}

/** Google's G, in its four colours — the one place in this build where a
 *  colour outside the system is allowed, for the same reason as the leaf: it
 *  is somebody's mark, not a decision of ours. */
export function GoogleMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`brand-mark brand-mark--google ${className}`.trim()}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.53 5.53 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.83Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.94-2.9l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.95H1.26v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.26a12 12 0 0 0 0 10.78l4.01-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.96 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.61l4.01 3.1C6.22 6.87 8.87 4.76 12 4.76Z"
      />
    </svg>
  );
}

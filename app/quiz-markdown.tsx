import type { ReactNode } from "react";

const INLINE = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*|_[^_\n]+_)/g;

function inline(text: string, keyPrefix: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) return <code key={key}>{part.slice(1, -1)}</code>;
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) return <strong key={key}>{part.slice(2, -2)}</strong>;
    if (part.length > 2 && (part.startsWith("*") && part.endsWith("*") || part.startsWith("_") && part.endsWith("_"))) return <em key={key}>{part.slice(1, -1)}</em>;
    return part;
  });
}

// Renders the small Markdown subset used in quizzes (fenced code, inline code, bold, italics) as React nodes.
export default function QuizMarkdown({ text }: { text: string }) {
  const parts = text.split(/```[^\n]*\n([\s\S]*?)```/g);
  return <>{parts.map((part, index) => index % 2
    ? <pre key={`code-${part}`}><code>{part.replace(/\n$/, "")}</code></pre>
    : inline(part, `text-${part.length}-${index}`))}</>;
}

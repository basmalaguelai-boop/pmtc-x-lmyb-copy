import MarkdownMath from "@/components/tutor/MarkdownMath";
import { toChatBullets } from "@/lib/chatBullets";

// Le chat ne reprend jamais la voix mot pour mot : il n'affiche que les puces
// essentielles du tour (synthèse du tour, sinon version condensée).
export default function ChatEssentials({ message }) {
  const bullets = message?.bullets?.length
    ? message.bullets
    : toChatBullets(message?.display || message?.content);

  if (!bullets.length) {
    return (
      <div className="text-sm font-body leading-relaxed">
        <MarkdownMath>{message?.display || message?.content || ""}</MarkdownMath>
      </div>
    );
  }

  return (
    <ul className="space-y-1.5 text-sm font-body leading-relaxed">
      {bullets.map((bullet, i) => (
        <li key={i} className="flex gap-1.5">
          <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[#A685E2] shrink-0" aria-hidden="true" />
          <span className="min-w-0">
            <MarkdownMath>{bullet}</MarkdownMath>
          </span>
        </li>
      ))}
    </ul>
  );
}
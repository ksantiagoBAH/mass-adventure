import { useRef } from "react";
import { useMassContent } from "../hooks/useMassContent";
import type { Part } from "../data/massParts";
import { Illustration } from "./Illustration";
import { Icon } from "./Icon";
import { useNarration } from "../hooks/useNarration";
import { ParishArtwork } from "./ParishArtwork";
import { ResponsePractice } from "./ResponsePractice";
import { LessonScene } from "./LessonScene";
export default function PartCard({
  part,
  index,
  onSwipe,
  voice,
  useRecording,
}: {
  part: Part;
  index: number;
  onSwipe: (direction: number) => void;
  voice: SpeechSynthesisVoice | null;
  useRecording: boolean;
}) {
  const { ui, phrases, getNarrationText, responsePractice } = useMassContent();
  const touch = useRef<{ x: number; y: number; time: number; reduced: boolean } | null>(null);
  const text = getNarrationText(part);
  const { speaking, audioMessage, read } = useNarration(text, voice, useRecording ? part.id : undefined);
  return (
    <article
      className="part-card"
      onTouchStart={(e) => {
        if ((e.target as Element).closest("button, .response-practice")) {
          touch.current = null;
          return;
        }
        touch.current =
          e.touches.length === 1
            ? { x: e.touches[0].clientX, y: e.touches[0].clientY,
                time: e.timeStamp,
                reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches }
            : null;
      }}
      onTouchMove={(e) => {
        const start = touch.current;
        if (!start) return;
        const dx = e.touches[0].clientX - start.x;
        const dy = e.touches[0].clientY - start.y;
        if (e.touches.length !== 1 || (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx))) {
          touch.current = null;
          e.currentTarget.style.removeProperty("translate");
          return;
        }
        if (!start.reduced && Math.abs(dx) > 8) {
          const limit = e.currentTarget.clientWidth * 0.22;
          e.currentTarget.style.translate = `${limit * Math.tanh(dx / limit)}px`;
        }
      }}
      onTouchCancel={(e) => {
        e.currentTarget.style.removeProperty("translate");
        touch.current = null;
      }}
      onTouchEnd={(e) => {
        e.currentTarget.style.removeProperty("translate");
        const start = touch.current;
        touch.current = null;
        if (!start || e.changedTouches.length !== 1 || e.touches.length !== 0)
          return;
        const dx = e.changedTouches[0].clientX - start.x;
        const dy = e.changedTouches[0].clientY - start.y;
        const flick = Math.abs(dx) > 32 && e.timeStamp - start.time < 180;
        if ((Math.abs(dx) > 65 || flick) && Math.abs(dx) > Math.abs(dy) * 1.5)
          onSwipe(dx < 0 ? 1 : -1);
      }}
    >
      <div className="part-art">
        <LessonScene partId={part.id}>
        {part.id === "gifts" ? (
          <ParishArtwork kind="altar" />
        ) : (
          <Illustration kind={part.art} alt={part.alt} variant={index} />
        )}
        </LessonScene>
        {part.rite && <span className="rite">{part.rite}</span>}
      </div>
      <div className="part-body">
        <div className="part-title">
          <h2>{part.name}</h2>
          <button
            className="read"
            onClick={read}
            aria-label={speaking ? ui.stopReading : ui.read}
          >
            <Icon name="sound" />
            {speaking ? ui.stop : ui.read}
          </button>
        </div>
        <p className={audioMessage ? undefined : "sr-only"} role="status">
          {audioMessage}
        </p>
        <h3>{ui.happening}</h3>
        <p>{part.happening}</p>
        <h3>{ui.why}</h3>
        <p>{part.why}</p>
        <div className="try">
          <span className="try-label">✦ {ui.try}</span>
          <p>{part.action}</p>
        </div>
        {responsePractice[part.id] && <ResponsePractice key={part.id} partId={part.id} voice={voice} useRecording={useRecording} />}
        {part.glossary && (
          <div className="glossary">
            <span>{ui.glossary}</span>
            <strong>{part.glossary[0]}</strong>
            <p>{part.glossary[1]}</p>
          </div>
        )}
        <details>
          <summary>{phrases.parentReference(part.ccc)}</summary>
          <p>{part.note || ui.referenceDefault}</p>
        </details>
      </div>
    </article>
  );
}

"use client";
import { useRef, useState } from "react";
import { QuestionType, SegmentType } from "./Questions";
import Temps from "./Temps";

const SHAKE = [
  { transform: "translateX(0)" },
  { transform: "translateX(-7px)" },
  { transform: "translateX(6px)" },
  { transform: "translateX(-4px)" },
  { transform: "translateX(0)" },
];
const POP = [
  { transform: "scale(1)" },
  { transform: "scale(1.02)" },
  { transform: "scale(0.998)" },
  { transform: "scale(1)" },
];

const Segment = ({
  segment,
  picked,
  answered,
  onToggle,
}: {
  segment: SegmentType;
  picked: boolean;
  answered: boolean;
  onToggle: () => void;
}) => {
  const shell = answered
    ? picked && segment.correct
      ? "border-[rgb(var(--success-rgb))] bg-[rgba(var(--success-rgb),0.35)]"
      : picked && !segment.correct
        ? "border-[var(--danger-color)] bg-[color-mix(in_srgb,var(--danger-color)_22%,transparent)] line-through decoration-[var(--danger-color)]"
        : segment.correct
          ? "border-dashed border-[rgb(var(--success-rgb))] bg-[var(--container-color)]"
          : "border-transparent bg-[var(--container-color)] opacity-60"
    : picked
      ? "border-[#fdf06a] bg-[#fdf06a] text-[#1c1c1c]"
      : "border-[var(--border-color)] bg-[var(--container-color)] hover:border-[var(--chip-blue-border)]";

  return (
    <button
      type="button"
      disabled={answered}
      aria-pressed={picked}
      onClick={onToggle}
      className={`max-w-full rounded-lg border-2 border-solid px-3 py-1 text-left leading-6 duration-200 ${shell} ${
        answered ? "cursor-default" : "cursor-pointer"
      }`}
    >
      <Temps>{segment.text}</Temps>
    </button>
  );
};

const Highlight = ({
  question,
  answered,
  onSettle,
  saved,
  onClear,
}: {
  question: QuestionType;
  answered: boolean;
  onSettle: (correct: boolean, value: unknown) => void;
  saved?: unknown;
  onClear: () => void;
}) => {
  const segments = question.segments ?? [];
  const [picked, setPicked] = useState<string[]>((saved as string[]) ?? []);
  const frameRef = useRef<HTMLDivElement>(null);

  const keys = segments.filter((segment) => segment.correct).map((s) => s.id);
  const cap = question.select;
  const hit = picked.filter((id) => keys.includes(id)).length;
  const miss = picked.length - hit;
  const earned = Math.max(0, hit - miss);

  const toggle = (id: string) => {
    if (answered) return;
    setPicked((prev) => {
      if (prev.includes(id)) return prev.filter((entry) => entry !== id);
      if (cap && prev.length >= cap) return prev;
      return [...prev, id];
    });
  };

  const check = () => {
    const perfect = hit === keys.length && miss === 0;
    const node = frameRef.current;
    if (
      node &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      node.animate(perfect ? POP : SHAKE, {
        duration: perfect ? 460 : 480,
        easing: "ease-out",
      });
    }
    onSettle(perfect, picked);
  };

  const reset = () => {
    setPicked([]);
    onClear();
  };

  return (
    <div className="mb-5">
      {!answered && question.note && (
        <p className="mb-4 rounded-2xl bg-[var(--body-color)] p-4 text-sm text-[var(--muted-color)]">
          {question.note}
        </p>
      )}

      <div
        ref={frameRef}
        className="mb-5 flex flex-wrap gap-2.5 rounded-2xl bg-[var(--body-color)] p-4"
      >
        {segments.map((segment) => (
          <Segment
            key={segment.id}
            segment={segment}
            picked={picked.includes(segment.id)}
            answered={answered}
            onToggle={() => toggle(segment.id)}
          />
        ))}
      </div>

      {answered && (
        <div className="mb-5 grid gap-y-3">
          {segments.map((segment) => {
            const took = picked.includes(segment.id);
            if (!took && !segment.correct) return null;
            const tone =
              took && segment.correct
                ? "border-[rgb(var(--success-rgb))] bg-[rgba(var(--success-rgb),0.12)]"
                : took
                  ? "border-[var(--danger-color)] bg-[color-mix(in_srgb,var(--danger-color)_10%,transparent)]"
                  : "border-dashed border-[rgb(var(--success-rgb))] bg-[var(--body-color)]";
            const label =
              took && segment.correct
                ? "Correct"
                : took
                  ? "Should not be highlighted"
                  : "Missed";

            return (
              <div
                key={segment.id}
                className={`animate-fadeIn rounded-xl border-2 border-solid p-4 ${tone}`}
              >
                <span className="text-xs font-bold uppercase tracking-wide text-[var(--title-color)]">
                  {label}
                </span>
                <p className="mt-1 text-sm">
                  <Temps>{segment.text}</Temps>
                </p>
                <p className="mt-1 text-sm text-[var(--muted-color)]">
                  <Temps>{segment.rationale}</Temps>
                </p>
              </div>
            );
          })}
        </div>
      )}

      {answered ? (
        <p className="animate-fadeIn rounded-2xl bg-[var(--body-color)] p-4 text-center">
          <span className="font-bold text-[var(--title-color)]">
            {hit} of {keys.length}
          </span>{" "}
          highlighted correctly
          {miss > 0 && (
            <>
              , with{" "}
              <span className="font-bold text-[var(--primary-color)]">
                {miss}
              </span>{" "}
              that should not have been
            </>
          )}
          . Plus and minus scoring gives {earned}{" "}
          {earned === 1 ? "point" : "points"}.
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={!picked.length}
            onClick={check}
            className="inline-block rounded-md border-[1px] border-solid border-transparent bg-[var(--primary-color)] px-8 py-3 font-bold leading-4 text-[var(--on-primary)] shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            Check answer
          </button>
          <button
            type="button"
            onClick={reset}
            className="text-xs font-bold uppercase tracking-wide text-[var(--muted-color)] duration-300 hover:text-[var(--primary-color)]"
          >
            Clear
          </button>
          <span className="text-sm text-[var(--muted-color)]">
            {picked.length} highlighted
            {cap ? ` of ${cap} requested` : ""}
          </span>
        </div>
      )}
    </div>
  );
};

export default Highlight;

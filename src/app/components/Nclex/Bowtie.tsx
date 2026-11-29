"use client";
import { Fragment, useRef, useState } from "react";
import { OptionType, PoolType, poolsOf, QuestionType } from "./Questions";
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
  { transform: "scale(1.03)" },
  { transform: "scale(0.997)" },
  { transform: "scale(1)" },
];

const ORDER = ["actions", "condition", "parameters"];

const sortPools = (entries: [string, PoolType][]) =>
  [...entries].sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]));

const Connector = ({ flip }: { flip?: boolean }) => (
  <svg
    aria-hidden
    viewBox="0 0 40 100"
    preserveAspectRatio="none"
    className={`h-full w-full self-stretch text-[#cfc9bb] lg:hidden ${
      flip ? "-scale-x-100" : ""
    }`}
  >
    <line
      x1="2"
      y1="24"
      x2="38"
      y2="50"
      stroke="currentColor"
      strokeWidth="1.5"
      vectorEffect="non-scaling-stroke"
    />
    <line
      x1="2"
      y1="76"
      x2="38"
      y2="50"
      stroke="currentColor"
      strokeWidth="1.5"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
);

const Slot = ({
  option,
  answered,
  right,
  onRemove,
  onDrop,
  active,
}: {
  option?: OptionType;
  answered: boolean;
  right: boolean;
  onRemove: () => void;
  onDrop: () => void;
  active: boolean;
}) => {
  const [over, setOver] = useState(false);

  const shell = answered
    ? right
      ? "border-solid border-[rgb(var(--success-rgb))] bg-[rgba(var(--success-rgb),0.12)]"
      : "border-solid border-[var(--danger-color)] bg-[color-mix(in_srgb,var(--danger-color)_10%,transparent)]"
    : option
      ? "border-solid border-[var(--chip-blue-border)] bg-[var(--chip-blue-soft)]"
      : over
        ? "border-dashed border-[var(--chip-blue-border)] bg-[var(--chip-blue-soft)]"
        : active
          ? "border-dashed border-[var(--chip-blue-border)] bg-[var(--body-color)]"
          : "border-transparent bg-[var(--body-color)]";

  return (
    <button
      type="button"
      disabled={answered || !option}
      onClick={onRemove}
      onDragOver={(event) => {
        if (answered || option) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        if (answered || option) return;
        onDrop();
      }}
      className={`flex min-h-[5.5rem] w-full items-center justify-center rounded-2xl border-2 p-3 text-center text-sm duration-300 ${shell}`}
    >
      {option ? (
        <span className="flex flex-col gap-y-1">
          <span>{option.text}</span>
          {answered && (
            <span className="text-xs font-bold uppercase tracking-wide">
              {right ? "Correct" : "Not this one"}
            </span>
          )}
        </span>
      ) : (
        <span className="text-xs uppercase tracking-wide text-[#aaa397]">
          Drop or tap a choice
        </span>
      )}
    </button>
  );
};

const Bowtie = ({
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
  const pools = sortPools(poolsOf(question));
  const [placed, setPlaced] = useState<Record<string, string[]>>(
    (saved as Record<string, string[]>) ?? {},
  );
  const [held, setHeld] = useState<string | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const optionOf = (key: string, id: string) =>
    question.pools?.[key].options.find((option) => option.id === id);

  const rightIn = (key: string, id: string) => !!optionOf(key, id)?.correct;

  const full = pools.every(
    ([key, pool]) => (placed[key]?.length ?? 0) === pool.select,
  );

  const drop = (key: string, id: string) => {
    if (answered) return;
    setPlaced((prev) => {
      const pool = question.pools?.[key];
      const here = prev[key] ?? [];
      if (!pool || here.includes(id) || here.length >= pool.select) return prev;
      return { ...prev, [key]: [...here, id] };
    });
    setHeld(null);
  };

  const lift = (key: string, id: string) => {
    if (answered) return;
    setPlaced((prev) => ({
      ...prev,
      [key]: (prev[key] ?? []).filter((entry) => entry !== id),
    }));
  };

  const tap = (key: string, id: string) => {
    if (answered) return;
    if ((placed[key] ?? []).includes(id)) {
      lift(key, id);
      return;
    }
    drop(key, id);
  };

  const scored = pools.reduce(
    (sum, [key]) =>
      sum + (placed[key] ?? []).filter((id) => rightIn(key, id)).length,
    0,
  );
  const total = pools.reduce((sum, [, pool]) => sum + pool.select, 0);

  const check = () => {
    const hit = scored === total;

    const node = frameRef.current;
    if (
      node &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      node.animate(hit ? POP : SHAKE, {
        duration: hit ? 460 : 480,
        easing: "ease-out",
      });
    }

    onSettle(hit, placed);
  };

  const reset = () => {
    setPlaced({});
    setHeld(null);
    onClear();
  };

  const column = (key: string, pool: PoolType) => {
    const here = placed[key] ?? [];
    return (
      <div className="flex flex-col gap-y-3">
        <span className="text-center text-xs font-bold uppercase tracking-wide text-[var(--muted-color)]">
          {pool.label}
        </span>
        {Array.from({ length: pool.select }).map((_, index) => {
          const id = here[index];
          const option = id ? optionOf(key, id) : undefined;
          return (
            <Slot
              key={`${key}-${index}`}
              option={option}
              answered={answered}
              right={!!id && rightIn(key, id)}
              active={held !== null && held.startsWith(`${key}:`)}
              onRemove={() => id && lift(key, id)}
              onDrop={() => {
                if (!held) return;
                const [poolKey, optionId] = held.split(":");
                if (poolKey === key) drop(key, optionId);
              }}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="mb-5">
      <div
        ref={frameRef}
        className="mb-5 grid grid-cols-[1fr_2.5rem_1fr_2.5rem_1fr] items-center gap-x-2 gap-y-6 lg:grid-cols-1"
      >
        {column(pools[0][0], pools[0][1])}
        <Connector />
        {column(pools[1][0], pools[1][1])}
        <Connector flip />
        {column(pools[2][0], pools[2][1])}
      </div>

      <div className="grid grid-cols-[1fr_2.5rem_1fr_2.5rem_1fr] items-start gap-x-2 gap-y-6 lg:grid-cols-1">
        {pools.map(([key, pool], slot) => (
          <Fragment key={key}>
            {slot > 0 && <span aria-hidden className="lg:hidden" />}
            <div>
              <span className="block text-center text-xs font-bold uppercase tracking-wide text-[var(--muted-color)]">
                {pool.label}
                <span className="ml-2 font-normal normal-case">
                  choose {pool.select}
                </span>
              </span>

              <div className={`mt-2 grid ${answered ? "gap-y-4" : "gap-y-2"}`}>
                {pool.options.map((option) => {
                  const taken = (placed[key] ?? []).includes(option.id);
                  const shell = answered
                    ? option.correct
                      ? "border-[rgb(var(--success-rgb))] bg-[rgba(var(--success-rgb),0.12)]"
                      : taken
                        ? "border-[var(--danger-color)] bg-[color-mix(in_srgb,var(--danger-color)_10%,transparent)]"
                        : "border-transparent bg-[var(--body-color)] opacity-60"
                    : taken
                      ? "border-[var(--chip-blue-border)] bg-[var(--chip-blue-soft)]"
                      : "border-transparent bg-[var(--body-color)] hover:border-[var(--chip-blue-border)]";

                  return (
                    <div key={option.id}>
                      <button
                        type="button"
                        disabled={answered}
                        draggable={!answered}
                        onDragStart={() => setHeld(`${key}:${option.id}`)}
                        onDragEnd={() => setHeld(null)}
                        onClick={() => tap(key, option.id)}
                        aria-pressed={taken}
                        className={`flex w-full items-start gap-x-2 rounded-xl border-2 border-solid p-3 text-left text-sm duration-300 ${shell}`}
                      >
                        <span className="min-w-0 flex-1">
                          <Temps>{option.text}</Temps>
                        </span>
                        {answered && option.correct && (
                          <span className="shrink-0">✅</span>
                        )}
                        {answered && !option.correct && taken && (
                          <span className="shrink-0">❌</span>
                        )}
                      </button>

                      {answered && (
                        <p className="mt-1.5 animate-fadeIn px-[max(0px,calc(14px-2px))] text-sm leading-6 text-[var(--muted-color)]">
                          <Temps>{option.rationale}</Temps>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </Fragment>
        ))}
      </div>

      {answered && (
        <p className="mt-6 animate-fadeIn rounded-2xl bg-[var(--body-color)] p-4 text-center">
          <span className="font-bold text-[var(--title-color)]">
            {scored} of {total}
          </span>{" "}
          boxes placed correctly. Each box is scored on its own, so partial
          credit counts on the exam.
        </p>
      )}

      {!answered && (
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={!full}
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
            {pools.reduce((sum, [key]) => sum + (placed[key]?.length ?? 0), 0)}{" "}
            of {total} placed
          </span>
        </div>
      )}
    </div>
  );
};

export default Bowtie;

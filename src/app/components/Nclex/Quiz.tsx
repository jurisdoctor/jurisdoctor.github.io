"use client";
import { useEffect, useRef, useState } from "react";
import { PiStar, PiStarFill } from "react-icons/pi";
import Bowtie from "./Bowtie";
import { ResultType } from "./ChapterSet";
import Cloze from "./Cloze";
import Highlight from "./Highlight";
import Matching from "./Matching";
import Matrix from "./Matrix";
import Temps from "./Temps";
import Correct from "./Correct";
import NotQuite from "./NotQuite";
import Ordered from "./Ordered";
import {
  isCloze,
  isCountedPick,
  isGrid,
  isHighlight,
  isMatching,
  isMulti,
  answerStamp,
  PickedType,
  isOrdered,
  keysOf,
  OptionType,
  QuestionType,
} from "./Questions";

const SHAKE = [
  { transform: "translateX(0)" },
  { transform: "translateX(-9px)" },
  { transform: "translateX(8px)" },
  { transform: "translateX(-5px)" },
  { transform: "translateX(3px)" },
  { transform: "translateX(0)" },
];
const POP = [
  { transform: "scale(1)" },
  { transform: "scale(1.035)" },
  { transform: "scale(0.995)" },
  { transform: "scale(1)" },
];

const STUDY_PAUSE = 450;

const Option = ({
  option,
  chosen,
  answered,
  multi,
  onToggle,
}: {
  option: OptionType;
  chosen: boolean;
  answered: boolean;
  multi: boolean;
  onToggle: (id: string) => void;
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const wrongPick = answered && chosen && !option.correct;
  const missed = answered && !chosen && option.correct;
  const won = answered && chosen && option.correct;

  useEffect(() => {
    const node = ref.current;
    if (!node || !answered || !chosen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = node.animate(option.correct ? POP : SHAKE, {
      duration: option.correct ? 460 : 520,
      easing: "ease-out",
    });

    return () => animation.cancel();
  }, [answered, chosen, option.correct]);

  const shell = answered
    ? won
      ? "border-[rgb(var(--success-rgb))] bg-[rgba(var(--success-rgb),0.12)]"
      : wrongPick
        ? "border-[var(--danger-color)] bg-[color-mix(in_srgb,var(--danger-color)_10%,transparent)]"
        : missed
          ? "border-dashed border-[rgb(var(--success-rgb))] bg-[var(--body-color)]"
          : "border-transparent bg-[var(--body-color)] opacity-60"
    : chosen
      ? "border-[var(--chip-blue-border)] bg-[var(--chip-blue-soft)]"
      : "border-transparent bg-[var(--body-color)] hover:border-[var(--chip-blue-border)]";

  const badge = answered
    ? won || missed
      ? "bg-[rgb(var(--success-rgb))] text-white"
      : wrongPick
        ? "bg-[var(--danger-color)] text-[var(--on-primary)]"
        : "border-2 border-solid border-[var(--chip-blue-border)] text-[var(--chip-blue-border)]"
    : chosen
      ? "bg-[var(--chip-blue-border)] text-white"
      : "border-2 border-solid border-[var(--chip-blue-border)] text-[var(--chip-blue-border)]";

  return (
    <div>
      <button
        ref={ref}
        type="button"
        disabled={answered}
        aria-pressed={multi ? chosen : undefined}
        onClick={() => onToggle(option.id)}
        className={`flex w-full items-start gap-x-4 border-2 border-solid p-4 text-left duration-300 ${
          multi ? "rounded-xl" : "rounded-2xl"
        } ${shell}`}
      >
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center text-xs font-bold duration-300 ${
            multi ? "rounded-md" : "rounded-full"
          } ${badge}`}
        >
          {option.id.toUpperCase()}
        </span>

        <span className="min-w-0 flex-1 leading-7">
          <Temps>{option.text}</Temps>
        </span>

        {won && <span className="shrink-0 leading-7">✅</span>}
        {wrongPick && <span className="shrink-0 leading-7">❌</span>}
        {missed && (
          <span className="flex h-7 shrink-0 items-center rounded-md bg-[rgba(var(--success-rgb),0.18)] px-2 text-[10px] font-bold uppercase tracking-wide text-[var(--title-color)]">
            Missed
          </span>
        )}
      </button>

      {answered && (
        <p className="mt-[13px] animate-fadeIn px-[max(0px,calc(18px-2px))] text-sm leading-6 text-[var(--muted-color)]">
          <Temps>{option.rationale}</Temps>
        </p>
      )}
    </div>
  );
};

const Aside = ({
  label,
  body,
  italic,
  note,
}: {
  label: string;
  body: string;
  italic?: boolean;
  note?: string;
}) => (
  <div>
    <span className="text-xs font-bold uppercase tracking-wide text-[var(--muted-color)]">
      {label}
    </span>
    <p className={`mt-1 max-w-[80ch] ${italic ? "italic" : ""}`}>{body}</p>
    {note && (
      <p className="mt-1.5 max-w-[80ch] text-sm italic text-[var(--muted-color)]">
        {note}
      </p>
    )}
  </div>
);

const button =
  "inline-block rounded-md border-[1px] border-solid border-transparent bg-[var(--primary-color)] px-8 py-3 font-bold leading-4 text-[var(--on-primary)] shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none";
const ghost =
  "inline-block rounded-md border-[1px] border-solid border-transparent bg-[color-mix(in_srgb,var(--primary-color)_16%,transparent)] px-8 py-3 font-bold leading-4 text-[var(--primary-color)]";

const Quiz = ({
  label,
  questions,
  start,
  results,
  onResult,
  onMove,
  onRedo,
  total,
  hideCount = false,
  starred,
  onStar,
  finalRedoOnly = false,
  jumpToAnswer = true,
  study = false,
  recallable = false,
  picks,
  onPicks,
}: {
  label: string;
  questions: QuestionType[];
  start: number;
  results: Record<string, ResultType>;
  onResult: (id: string, correct: boolean) => void;
  onMove: (at: number) => void;
  onRedo?: (at: number) => void;
  total?: number;
  hideCount?: boolean;
  starred?: Record<string, true>;
  onStar?: (id: string) => void;
  finalRedoOnly?: boolean;
  jumpToAnswer?: boolean;
  study?: boolean;
  recallable?: boolean;
  picks?: Record<string, PickedType>;
  onPicks?: (id: string, picked: PickedType) => void;
}) => {
  const recallAt = (index: number) => {
    const entry = questions[index];
    if (!study || !recallable || !entry || !results[entry.id]) return undefined;
    const kept = picks?.[entry.id];
    return kept && kept.stamp === answerStamp(entry) ? kept : undefined;
  };
  const [at, setAt] = useState(start);
  const [recall, setRecall] = useState(() => recallAt(start));
  const [chosen, setChosen] = useState<string[]>(() =>
    Array.isArray(recall?.value) ? (recall.value as string[]) : [],
  );
  const [answered, setAnswered] = useState(!!recall);
  const [reveal, setReveal] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [redo, setRedo] = useState(0);
  const [done, setDone] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  const calm = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!answered || !reveal || !jumpToAnswer) return;
    answerRef.current?.scrollIntoView({
      behavior: calm() ? "auto" : "smooth",
      block: "start",
    });
  }, [answered, reveal, jumpToAnswer]);

  const right = questions.filter(
    (entry) => results[entry.id] === "solved",
  ).length;
  const asked = questions.filter((entry) => results[entry.id]).length;

  useEffect(() => {
    onMove(at);
  }, [at, onMove]);

  useEffect(() => {
    const node = topRef.current;
    if (redo === 0 || !node) return;
    if (study && node.getBoundingClientRect().top >= 0) return;
    node.scrollIntoView({ behavior: "auto", block: "start" });
  }, [redo, study]);

  const advance = useRef(() => {});
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => advance.current(), STUDY_PAUSE);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  const question = questions[at];
  if (!question) return null;

  const bowtie = question.type === "bowtie";
  const grid = isGrid(question);
  const marker = isHighlight(question);
  const ranked = isOrdered(question);
  const paired = isMatching(question);
  const gapped = isCloze(question);
  const counted = isCountedPick(question);
  const need = counted ? (question.select ?? 0) : 0;
  const built = bowtie || grid || marker || ranked || paired || gapped;
  const staged = !!question.caseId;
  const multi = built || isMulti(question);
  const floatStar =
    hideCount && !multi && !question.caseId && !question.scenario;
  const keys = built ? [] : keysOf(question);
  const correct = built
    ? results[question.id] === "solved"
    : chosen.length === keys.length && keys.every((id) => chosen.includes(id));

  const finish = (hit: boolean, value: unknown) => {
    if (leaving) return;
    onResult(question.id, hit);
    onPicks?.(question.id, { stamp: answerStamp(question), value });
    if (study) {
      setLeaving(true);
      return;
    }
    setReveal(true);
    setAnswered(true);
  };

  const settle = (picked: string[]) => {
    const hit =
      picked.length === keys.length && keys.every((id) => picked.includes(id));
    finish(hit, picked);
  };

  const toggle = (id: string) => {
    if (answered || leaving) return;
    if (!multi) {
      setChosen([id]);
      settle([id]);
      return;
    }
    setChosen((prev) =>
      prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id],
    );
  };

  const clear = (kept?: PickedType) => {
    setRecall(kept);
    setChosen(Array.isArray(kept?.value) ? (kept.value as string[]) : []);
    setAnswered(!!kept);
    setReveal(false);
    setLeaving(false);
    setRedo((prev) => prev + 1);
  };

  const next = () => {
    if (at + 1 >= questions.length) {
      setLeaving(false);
      setDone(true);
      return;
    }
    setAt(at + 1);
    clear(recallAt(at + 1));
  };
  advance.current = next;

  const redoQuestion = () => {
    clear();
    onRedo?.(at);
  };

  const again = () => {
    setAt(start);
    clear();
    setDone(false);
    onRedo?.(start);
  };

  if (done) {
    const pct = Math.round((right / Math.max(1, asked)) * 100);
    return (
      <div className="animate-fadeIn rounded-xl bg-[var(--container-color)] p-7 text-center shadow-xl">
        <h3 className="mb-2 text-2xl">{label} complete</h3>
        <p className="mb-6 text-lg">
          You scored{" "}
          <span className="font-bold text-[var(--title-color)]">
            {right} of {asked}
          </span>{" "}
          ({pct}%)
        </p>
        {(!finalRedoOnly || right < asked) && (
          <button type="button" onClick={again} className={button}>
            Redo
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      ref={topRef}
      data-shapes-safe
      className={`animate-fadeIn scroll-mt-4 rounded-xl bg-[var(--container-color)] p-7 shadow-xl ${
        floatStar ? "relative" : ""
      } ${leaving ? "pointer-events-none" : ""}`}
    >
      {question.caseId && (
        <div className="mb-4 rounded-2xl bg-[var(--chip-blue-soft)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <span className="text-xs font-bold uppercase tracking-wide text-[var(--case-label-color)]">
              Case study
            </span>
            <span className="text-xs font-bold uppercase tracking-wide text-[var(--case-label-color)]">
              Step {question.caseStep} of {question.caseSteps}
            </span>
          </div>

          <p className="mt-1 font-bold text-[var(--title-color)]">
            {question.caseTitle}
          </p>

          {question.caseSteps ? (
            <div className="mt-3 flex gap-x-1">
              {Array.from({ length: question.caseSteps }).map((_, index) => (
                <span
                  key={index}
                  className={`h-1.5 flex-1 rounded-sm duration-300 ${
                    index < (question.caseStep ?? 0)
                      ? "bg-[var(--chip-blue-border)]"
                      : "bg-[var(--chip-blue-track)]"
                  }`}
                />
              ))}
            </div>
          ) : null}
        </div>
      )}

      <div
        className={
          floatStar
            ? "absolute right-5 top-5"
            : "mb-3 flex items-center justify-between gap-x-4"
        }
      >
        <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          {!hideCount && (
            <span className="text-xs font-bold uppercase tracking-wide text-[var(--muted-color)]">
              {question.ordinal ?? at + 1} of {total ?? questions.length}
            </span>
          )}
          {multi && (
            <span className="rounded-md bg-[var(--chip-blue)] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--title-color)]">
              {bowtie
                ? "Bow tie"
                : marker
                  ? "Highlight"
                  : grid
                    ? "Matrix"
                    : ranked
                      ? "Place in order"
                      : paired
                        ? "Matching"
                        : gapped
                          ? "Drop down"
                          : counted
                            ? `Select ${need}`
                            : "Select all that apply"}
            </span>
          )}
        </span>

        <span className="ml-auto flex h-6 shrink-0 items-center gap-x-3 whitespace-nowrap text-sm text-[var(--muted-color)]">
          {!hideCount && (
            <span>
              {right} / {asked}
            </span>
          )}
          {onStar && (
            <button
              type="button"
              onClick={() => onStar(question.id)}
              aria-pressed={!!starred?.[question.id]}
              aria-label={
                starred?.[question.id]
                  ? "Remove from favorites"
                  : "Add to favorites"
              }
              title={
                starred?.[question.id]
                  ? "Remove from favorites"
                  : "Add to favorites"
              }
              className={`-m-1 inline-flex items-center justify-center rounded-full p-1 duration-300 hover:scale-110 ${
                starred?.[question.id]
                  ? "text-[hsl(43,100%,55%)]"
                  : "hover:text-[hsl(43,100%,55%)]"
              }`}
            >
              {starred?.[question.id] ? (
                <PiStarFill className="block" size={20} />
              ) : (
                <PiStar className="block" size={20} />
              )}
            </button>
          )}
        </span>
      </div>

      {question.scenario && (
        <p className="mb-4 rounded-2xl bg-[var(--body-color)] p-5 text-[var(--muted-color)]">
          {question.scenario}
        </p>
      )}

      {question.nursesNote && (
        <div className="mb-4 rounded-2xl p-5">
          <span className="text-xs font-bold uppercase tracking-wide text-[var(--muted-color)]">
            Nurses note
          </span>
          <p className="mt-1 whitespace-pre-line text-[var(--muted-color)]">
            {question.nursesNote}
          </p>
        </div>
      )}

      {question.baseline && (
        <div className="mb-4 rounded-2xl bg-[var(--body-color)] p-5">
          <span className="text-xs font-bold uppercase tracking-wide text-[var(--muted-color)]">
            Baseline
          </span>
          <p className="mt-1 text-[var(--muted-color)]">{question.baseline}</p>
        </div>
      )}

      {question.data && (
        <div className="mb-4 overflow-x-auto rounded-2xl bg-[var(--body-color)] p-4">
          <table className="w-full min-w-[30rem] border-collapse text-sm">
            <thead>
              <tr>
                {question.data.headers.map((head) => (
                  <th
                    key={head}
                    className="p-2 text-left text-xs font-bold uppercase tracking-wide text-[var(--title-color)]"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {question.data.rows.map((row) => (
                <tr
                  key={row[0]}
                  className="border-t-[1px] border-solid border-[#e4dfd3]"
                >
                  {row.map((cell, index) => (
                    <td
                      key={`${row[0]}-${index}`}
                      className={`p-2 ${index === 0 ? "font-bold text-[var(--title-color)]" : "text-[var(--muted-color)]"}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className={`mb-6 text-lg sm:text-base ${floatStar ? "pr-8" : ""}`}>
        <Temps>{question.stem}</Temps>
      </p>

      <div ref={answerRef} className="scroll-mt-4">
        {bowtie ? (
          <Bowtie
            key={`${question.id}-${redo}`}
            question={question}
            answered={answered}
            onSettle={finish}
            saved={recall?.value}
            onClear={() => setAnswered(false)}
          />
        ) : marker ? (
          <Highlight
            key={`${question.id}-${redo}`}
            question={question}
            answered={answered}
            onSettle={finish}
            saved={recall?.value}
            onClear={() => setAnswered(false)}
          />
        ) : grid ? (
          <Matrix
            key={`${question.id}-${redo}`}
            question={question}
            answered={answered}
            onSettle={finish}
            saved={recall?.value}
            onClear={() => setAnswered(false)}
          />
        ) : ranked ? (
          <Ordered
            key={`${question.id}-${redo}`}
            question={question}
            answered={answered}
            onSettle={finish}
            saved={recall?.value}
            onClear={() => setAnswered(false)}
          />
        ) : gapped ? (
          <Cloze
            key={`${question.id}-${redo}`}
            question={question}
            answered={answered}
            onSettle={finish}
            saved={recall?.value}
            onClear={() => setAnswered(false)}
          />
        ) : paired ? (
          <Matching
            key={`${question.id}-${redo}`}
            question={question}
            answered={answered}
            onSettle={finish}
            saved={recall?.value}
            onClear={() => setAnswered(false)}
          />
        ) : (
          <div
            className={`grid ${
              answered
                ? "mb-[13px] gap-y-[13px]"
                : `gap-y-3 ${multi ? "mb-6" : ""}`
            }`}
          >
            {question.options.map((option) => (
              <Option
                key={`${question.id}-${option.id}`}
                option={option}
                chosen={chosen.includes(option.id)}
                answered={answered}
                multi={multi}
                onToggle={toggle}
              />
            ))}
          </div>
        )}
      </div>

      {multi && !built && !answered && (
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={counted ? chosen.length !== need : !chosen.length}
            onClick={() => settle(chosen)}
            className={button}
          >
            Check answer
          </button>
          <span className="text-sm text-[var(--muted-color)]">
            {counted
              ? `${chosen.length} of ${need} selected`
              : `${chosen.length} selected`}
          </span>
        </div>
      )}

      {answered && (
        <div className="animate-fadeIn">
          {correct ? <Correct /> : <NotQuite />}

          <div className="mb-5 grid gap-y-4 rounded-2xl bg-[var(--body-color)] p-5">
            {question.takeaway ? (
              <Aside
                label="Takeaway"
                body={question.takeaway}
                note={question.coverage}
              />
            ) : (
              question.coverage && (
                <Aside label="Client need" body={question.coverage} />
              )
            )}
            {question.strategy && (
              <Aside label="Strategy" body={question.strategy} italic />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              disabled={!study && staged && !correct}
              onClick={next}
              className={button}
            >
              {at + 1 >= questions.length ? "See score" : "Next question"}
            </button>
            {!finalRedoOnly && (
              <button type="button" onClick={redoQuestion} className={ghost}>
                Redo
              </button>
            )}

            {!study && staged && !correct && (
              <span className="text-sm text-[var(--muted-color)]">
                Each step feeds the next, so get this one right before moving
                on.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Quiz;

import Fluff, { CREAM, DEEP, INK, Puff } from "./Fluff";

const HEAD: Puff[] = [
  [32, 28, 17],
  [32, 12, 6.2],
  [41.7, 15.06, 6.2],
  [47.69, 23.06, 6.2],
  [47.69, 32.94, 6.2],
  [41.7, 40.94, 6.2],
  [32, 44, 6.2],
  [22.3, 40.94, 6.2],
  [16.31, 32.94, 6.2],
  [16.31, 23.06, 6.2],
  [22.3, 15.06, 6.2],
];

const NotQuite = () => (
  <div
    role="status"
    className="mb-5 flex w-fit max-w-full items-center gap-x-4 rounded-2xl bg-[color-mix(in_srgb,var(--danger-color)_32%,transparent)] px-5 py-3 ring-2 ring-inset ring-[var(--danger-color)]"
  >
    <span className="text-xl font-bold leading-7 text-[var(--title-color)]">
      Not quite
    </span>
    <svg
      viewBox="0 0 64 68"
      className="-my-2 h-10 w-10 shrink-0 overflow-visible"
      aria-hidden
    >
      <Fluff
        line={3}
        puffs={[
          [32, 55, 10],
          [24, 58, 6.5],
          [40, 58, 6.5],
        ]}
      />
      <ellipse cx="32" cy="57" rx="6.5" ry="6" fill={CREAM} />
      <Fluff
        line={2.6}
        puffs={[
          [23.5, 64, 4.4],
          [40.5, 64, 4.4],
        ]}
      />
      <g className="sad-head">
        {[13.5, 50.5].map((x) => (
          <g key={x} className={x < 32 ? "sad-ear-left" : "sad-ear-right"}>
            <ellipse
              cx={x}
              cy="33"
              rx="7.5"
              ry="12"
              transform={`rotate(${x < 32 ? 22 : -22} ${x} 33)`}
              fill={DEEP}
              stroke={INK}
              strokeWidth="2.6"
            />
          </g>
        ))}
        <Fluff line={3.2} puffs={HEAD} />
        <g className="sad-face">
          <ellipse cx="32" cy="35" rx="10.5" ry="8" fill={CREAM} />
          <circle cx="24.5" cy="25" r="2.8" fill={INK} />
          <circle cx="25.4" cy="24" r="0.9" fill="#ffffff" />
          <circle cx="39.5" cy="25" r="2.8" fill={INK} />
          <circle cx="40.4" cy="24" r="0.9" fill="#ffffff" />
          <path
            d="M20.5 20.5q4-0.8 7-3.6M43.5 20.5q-4-0.8-7-3.6"
            fill="none"
            stroke={INK}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M27.6 30.2h8.8q0.8 0 0.5 1.1-1.6 3.4-4.9 3.4t-4.9-3.4q-0.3-1.1 0.5-1.1z"
            fill={INK}
          />
          <path
            d="M32 34.6v2.6M27.4 40.4q4.6-4.4 9.2 0"
            fill="none"
            stroke={INK}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="19.5" cy="33" r="2.4" fill="#F4A58A" opacity="0.55" />
          <circle cx="44.5" cy="33" r="2.4" fill="#F4A58A" opacity="0.55" />
          <path
            className="sad-tear"
            d="M24.5 28.5q2.6 3.6 2.6 5.1a2.6 2.6 0 0 1-5.2 0q0-1.5 2.6-5.1z"
            fill="#8fd0ff"
            stroke={INK}
            strokeWidth="0.8"
            opacity="0"
          />
        </g>
      </g>
    </svg>
  </div>
);

export default NotQuite;

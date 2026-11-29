import Fluff, { CREAM, DEEP, INK, Puff } from "./Fluff";

const TAIL: Puff[] = [
  [26, 33, 4],
  [21.5, 30, 4.4],
  [17.5, 25.5, 4.2],
  [21.5, 23.5, 3.4],
];

const BODY: Puff[] = [
  [30, 35.5, 7.6],
  [38, 32.5, 8],
  [47, 33, 8],
  [55, 35.5, 7.4],
  [32, 41.5, 6.4],
  [41, 42, 7],
  [50, 41, 6.6],
];

const HEAD: Puff[] = [
  [73, 23.5, 11.5],
  [73, 12.5, 4.6],
  [79.6, 14.6, 4.6],
  [83.4, 20, 4.4],
  [83, 27, 4.4],
  [78.8, 32.4, 4.6],
  [72, 34.4, 5],
  [65.4, 32, 5],
  [62.2, 26, 4.6],
  [62.4, 19.4, 4.6],
  [66.4, 14.4, 4.6],
];

const Leg = ({
  name,
  x,
  delay,
  fill,
}: {
  name: "hind" | "fore";
  x: number;
  delay: string;
  fill?: string;
}) => (
  <g
    className={`dog-joint dog-${name}-up`}
    style={{ transformOrigin: `${x + 5}px 40px`, animationDelay: delay }}
  >
    <path
      d={`M${x + 0.8} 41 C${x} 45 ${x + 1} 48 ${x + 1.5} 51 L${x + 8} 51 C${x + 9} 47 ${x + 9.6} 44 ${x + 8.6} 41`}
      fill={fill ?? "#F2C265"}
      stroke={INK}
      strokeWidth="1.4"
    />
    <g
      className={`dog-joint dog-${name}-low`}
      style={{ transformOrigin: `${x + 5}px 49px`, animationDelay: delay }}
    >
      <Fluff
        fill={fill}
        line={1.8}
        puffs={[
          [x + 4.6, 52.6, 3.5],
          [x + 7.8, 54, 2.8],
        ]}
      />
    </g>
  </g>
);

const Puppy = () => (
  <svg viewBox="0 0 100 60" className="h-full w-full overflow-visible">
    <Leg name="hind" x={32} delay="-0.31s" fill={DEEP} />
    <Leg name="fore" x={52} delay="-0.465s" fill={DEEP} />
    <g className="dog-joint dog-body">
      <g
        className="dog-joint dog-tail"
        style={{ transformOrigin: "26px 34px" }}
      >
        <Fluff puffs={TAIL} />
      </g>
      <Fluff puffs={BODY} />
      <g fill={CREAM}>
        <circle cx="39" cy="44" r="3.6" />
        <circle cx="45" cy="44.4" r="3.8" />
      </g>
      <path
        d="M31 35q2.5-2.6 5 0M41 31q2.5-2.6 5 0M48 37q2.5-2.6 5 0M35 40q2-2 4 0"
        fill="none"
        stroke={DEEP}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <g
        className="dog-joint dog-head"
        style={{ transformOrigin: "62px 34px" }}
      >
        <Fluff puffs={HEAD} />
        <ellipse
          cx="83.5"
          cy="28.5"
          rx="8.6"
          ry="6.2"
          fill={CREAM}
          stroke={INK}
          strokeWidth="1"
        />
        <path
          d="M90.4 28.4v1.8M90.4 30.2q-2.4 2.4-5.4 0.4"
          fill="none"
          stroke={INK}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M86.4 31.7q1.6 5 4-0.1z"
          fill="#F08A9B"
          stroke={INK}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <ellipse cx="90.6" cy="25.8" rx="3.4" ry="2.6" fill={INK} />
        <ellipse
          cx="89.8"
          cy="25"
          rx="1.1"
          ry="0.6"
          fill="#ffffff"
          opacity="0.45"
        />
        <circle cx="76.5" cy="28.5" r="2.2" fill="#F4A58A" opacity="0.6" />
        <circle cx="79.5" cy="21.5" r="2.5" fill={INK} />
        <circle cx="80.3" cy="20.6" r="0.85" fill="#ffffff" />
        <path
          d="M76 17.6q3.2-2.2 6.4-0.4"
          fill="none"
          stroke={INK}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <g
          className="dog-joint dog-ear"
          style={{ transformOrigin: "68px 16px" }}
        >
          <ellipse
            cx="65.5"
            cy="26"
            rx="5.8"
            ry="11"
            transform="rotate(20 65.5 26)"
            fill={DEEP}
            stroke={INK}
            strokeWidth="1.6"
          />
        </g>
      </g>
    </g>
    <Leg name="hind" x={25} delay="0s" />
    <Leg name="fore" x={48} delay="-0.155s" />
  </svg>
);

export default Puppy;

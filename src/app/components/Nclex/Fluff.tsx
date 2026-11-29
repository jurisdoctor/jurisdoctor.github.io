export const INK = "#1d1d1b";
export const COAT = "#F2C265";
export const DEEP = "#CF9334";
export const CREAM = "#FBE3AE";

export type Puff = [x: number, y: number, r: number];

// A clump of curls drawn like the logo: every circle is inked first and then
// filled again on top, which leaves one outline around the whole clump.
const Fluff = ({
  puffs,
  fill = COAT,
  line = 2,
}: {
  puffs: Puff[];
  fill?: string;
  line?: number;
}) => (
  <>
    <g fill={fill} stroke={INK} strokeWidth={line}>
      {puffs.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
      ))}
    </g>
    <g fill={fill}>
      {puffs.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
      ))}
    </g>
  </>
);

export default Fluff;

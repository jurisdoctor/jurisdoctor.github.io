import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

const TRIM = "2px";

const tighter = Object.fromEntries(
  Object.entries(defaultTheme.spacing).map(([key, value]) => [
    key,
    value === "0px" || value === "1px" || !/rem$/.test(value)
      ? value
      : `max(0px, calc(${value} - ${TRIM}))`,
  ]),
);

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  future: { hoverOnlyWhenSupported: true },
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      "2xl": { max: "1535px" },

      xl: { max: "1279px" },

      lg: { max: "1023px" },

      md: { max: "767px" },

      sm: { max: "576px" },

      xs: { max: "350px" },
    },
    extend: {
      fontFamily: {
        mono: ["Digits", ...defaultTheme.fontFamily.mono],
      },
      padding: tighter,
      margin: tighter,
      gap: tighter,
      space: tighter,
      borderRadius: {
        DEFAULT: "6px",
        sm: "4px",
        md: "10px",
        lg: "12px",
        xl: "20px",
        "2xl": "20px",
        "3xl": "24px",
      },
      fontWeight: {
        semibold: "500",
        bold: "500",
      },
      boxShadow: {
        md: "inset 0 0 0 1px var(--border-color)",
        lg: "inset 0 0 0 1px var(--border-color)",
        xl: "inset 0 0 0 1px var(--border-color)",
        "2xl": "inset 0 0 0 1px var(--border-color)",
      },
      animation: {
        mouseBounce: "animateMouse 1s linear infinite",
        dribbleSway: "animateSway 2s linear infinite",
        fillBar: "fillBar 1.5s ease-out forwards",
        strike: "strike 2.6s ease-in-out infinite",
        mark: "mark 2.6s ease-in-out infinite",
        indeterminate: "indeterminate 1.8s ease-in-out infinite",
        fadeIn: "fadeIn 0.3s ease-out both",
        tileBounce: "tileBounce 1.6s ease-in-out infinite",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      keyframes: {
        animateMouse: {
          "0%, 100%": {
            top: "29%",
          },
          "15%, 50%": {
            top: "50%",
          },
        },
        animateSway: {
          "0%,60%,100%": { transform: "rotate(0.0deg)" },
          "10%,30%": { transform: "rotate(24deg)" },
          "20%": { transform: "rotate(-18deg)" },
          "40%": { transform: "rotate(-34deg)" },
          "50%": { transform: "rotate(10.0deg)" },
        },
        fillBar: {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        mark: {
          "0%": { transform: "scaleX(0)", opacity: "1" },
          "30%": { transform: "scaleX(1)", opacity: "1" },
          "75%": { transform: "scaleX(1)", opacity: "1" },
          "88%": { transform: "scaleX(1)", opacity: "0" },
          "89%": { transform: "scaleX(0)", opacity: "0" },
          "100%": { transform: "scaleX(0)", opacity: "0" },
        },
        strike: {
          "0%": { width: "0%", opacity: "1" },
          "30%": { width: "100%", opacity: "1" },
          "75%": { width: "100%", opacity: "1" },
          "88%": { width: "100%", opacity: "0" },
          "89%": { width: "0%", opacity: "0" },
          "100%": { width: "0%", opacity: "0" },
        },
        indeterminate: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(400%)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        tileBounce: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-3px)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;

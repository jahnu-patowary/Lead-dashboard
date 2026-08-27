import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0B0F14",
        surface: "#12181F",
        surface2: "#161D26",
        border: "#232B35",
        text: "#E6EDF3",
        muted: "#8B98A5",
        signal: "#F5A524",
        good: "#34D399",
        bad: "#F87171",
        info: "#5B9DF9",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
    },
  },
  plugins: [],
};
export default config;

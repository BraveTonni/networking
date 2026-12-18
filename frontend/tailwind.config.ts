import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: "#0B0E14",
        panel: "#10141F",
        raised: "#161B29",
        line: "#232B3D",
        ink: "#E7ECF5",
        muted: "#8E99AD",
        accent: "#6366F1",
        "accent-hover": "#818CF8",
        danger: "#F87171",
        success: "#34D399",
        warning: "#FBBF24",
      },
      fontFamily: {
        sans: ['"Segoe UI"', "Roboto", "Helvetica Neue", "sans-serif"],
      },
    },
  },
  plugins: [typography],
};

export default config;

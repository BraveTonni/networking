import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: "#0A0C11",
        panel: "#11151D",
        raised: "#161C29",
        line: "#232B3D",
        lineHover: "#303A4E",
        ink: "#E7ECF5",
        muted: "#8E99AD",
        mutedSoft: "#5A6476",
        accent: "#6366F1",
        "accent-hover": "#818CF8",
        "accent-dim": "#3A4ADE",
        danger: "#F87171",
        dangerDim: "#9A2B2B",
        success: "#34D399",
        warning: "#FBBF24",
      },
      ringColor: {
        accent: "#6366F1",
        danger: "#F87171",
      },
      ringOffsetColor: {
        base: "#0A0C11",
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
      },
      spacing: {
        1: "0.25rem",
        2: "0.5rem",
        3: "0.75rem",
        4: "1rem",
        5: "1.25rem",
        6: "1.5rem",
        8: "2rem",
        10: "2.5rem",
        12: "3rem",
        16: "4rem",
        20: "5rem",
      },
      borderRadius: {
        sm: "0.375rem",
        md: "0.5rem",
        lg: "0.75rem",
        xl: "1rem",
        full: "9999px",
      },
      boxShadow: {
        sm: "0 1px 2px 0 rgb(0 0 0 / 0.4)",
        md: "0 4px 6px -1px rgb(0 0 0 / 0.4), 0 2px 4px -2px rgb(0 0 0 / 0.4)",
        lg: "0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.3)",
        inner: "inset 0 2px 4px 0 rgb(0 0 0 / 0.3)",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      transitionDuration: {
        200: "200ms",
        300: "300ms",
        500: "500ms",
      },
    },
  },
  plugins: [typography],
};

export default config;

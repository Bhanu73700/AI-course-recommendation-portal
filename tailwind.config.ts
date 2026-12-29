import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontSize: {
        xs: ["0.875rem", { lineHeight: "1.25rem" }],
      },
      colors: {
        background: "var(--background)",
        surface: "var(--surface)",
        border: "var(--border)",
        foreground: "var(--foreground)",
        muted: "var(--muted-text)",
        accent: {
          DEFAULT: "var(--accent)",
          soft: "var(--accent-soft)",
          hover: "var(--accent-hover)",
        },
        button: {
          DEFAULT: "var(--button-bg)",
          foreground: "var(--button-foreground)",
          hover: "var(--button-hover)",
        },
        success: "var(--success)",
        warning: "var(--warning)",
        danger: "var(--danger)",
      },
      borderRadius: {
        card: "18px",
        input: "10px",
        button: "8px",
        badge: "9999px",
      },
      maxWidth: {
        content: "1440px",
      },
      letterSpacing: {
        tightest: "-0.03em",
        label: "0.06em",
      },
    },
  },
  plugins: [],
};
export default config;

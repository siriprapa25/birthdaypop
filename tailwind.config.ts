import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "ui-rounded", "sans-serif"],
        body: ["var(--font-body)", "ui-rounded", "sans-serif"],
      },
      boxShadow: {
        dreamy: "0 22px 70px rgba(125, 88, 128, 0.14)",
        polaroid: "0 22px 45px rgba(84, 56, 74, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;

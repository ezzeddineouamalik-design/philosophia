import type { Config } from "tailwindcss";
export default { content: ["./app/**/*.{ts,tsx}"],
  theme: { extend: { colors: { navy: "#0E1A2F", ivory: "#F6F1E4", gold: "#B8975A" },
    fontFamily: { ar: ["Amiri", "serif"], ui: ["Cairo", "sans-serif"] } } } } satisfies Config;

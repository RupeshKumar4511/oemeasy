import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-inter)", "Inter", "system-ui", "-apple-system", "sans-serif"] },
      colors: { ebayBlue: "#3665f3", ebayBlueHover: "#2b50c7", ebayRed: "#e53238", ebayYellow: "#f5af02", ebayGreen: "#86b817", surface: "#f7f7f7" },
    },
  },
} satisfies Config;

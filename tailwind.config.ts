import { type Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          start: "#002b22",
          end: "#001510",
        },
        brand: {
          neon: "#00ff5e",
          pink: "#ff0088",
          deep: "#003d30",
          dark: "#001a14",
          purple: "#8000ff",
        },
      },
      backgroundImage: {
        "glossy-gradient": "linear-gradient(180deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 100%)",
        "jackpot-gradient": "linear-gradient(90deg, #ff0088 0%, #d40071 100%)",
      },
      animation: {
        "marquee": "marquee 20s linear infinite",
        "shine": "shine 3s infinite",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(-100%)" },
        },
        shine: {
          "0%": { left: "-100%" },
          "20%": { left: "100%" },
          "100%": { left: "100%" },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0E1B2A",
        mint: "#14B56F",
        gold: "#E0B24A",
        slate: "#314156",
        cloud: "#F6F8FB"
      },
      boxShadow: {
        glow: "0 24px 64px rgba(10, 31, 53, 0.16)"
      }
    }
  },
  plugins: []
};

export default config;


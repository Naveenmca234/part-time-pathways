import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ptp: {
          blue: "#4568A6",
          navy: "#19387E",
          green: "#4CAF50"
        }
      }
    }
  },
  plugins: []
};
export default config;

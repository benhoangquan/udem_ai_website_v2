import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sky: "#6F9BFF", // main blue
        navy: "#0A1A33", // text and dark bands
        lemon: "#FFF6C2", // paper section, hovered rows
        marker: "#FFE869", // the pin on the globe
        slate: "#4A5A75", // secondary text on white and lemon
        mist: "#C9D8EE", // secondary text on navy
      },
      fontFamily: {
        serif: ["Times New Roman", "Times", "serif"], // the paper preview
        sans: ["Apfel Grotezk", "Helvetica Neue", "Arial", "sans-serif"],
        // Quoted, because an unquoted CSS font name cannot contain "10".
        pixel: ["'Jersey 10'", "Apfel Grotezk", "Arial", "sans-serif"],
      },
      fontSize: {
        // Page and section titles, set in font-pixel.
        page: [
          "clamp(44px, max(7.56vw, min(14vw, 53px)), 110px)",
          { lineHeight: "0.84" },
        ],
        section: ["clamp(43px, 5.28vw, 72px)", { lineHeight: "0.84" }],
        // Names of people, groups, projects and posts.
        name: [
          "clamp(34px, 4.4vw, 60px)",
          { lineHeight: "1.04", letterSpacing: "-0.02em" },
        ],
      },
      spacing: {
        gutter: "clamp(20px, 4.5vw, 64px)",
        section: "clamp(64px, 8vw, 120px)",
      },
      screens: {
        nav: "960px", // the full navigation fits from here
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

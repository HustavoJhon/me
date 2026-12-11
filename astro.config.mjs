import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";
import { asciiCodeFrame } from "./src/lib/ascii/code-frame.ts";

/**
 * Gruvbox token colours under WCAG AA (4.5:1) on the code background, replaced by darker
 * (light theme) or lighter (dark theme) tones of the same hue.
 */
const TOKEN_FIXES = {
  light: {
    "#B57614": "#8F5C0F", // yellow: types, attributes
    "#79740E": "#66620B", // green: strings
    "#7C6F64": "#665C54", // grey: punctuation
    "#928374": "#6A6058", // grey: comments
  },
  dark: {
    "#928374": "#A89984", // grey: comments
  },
};

/** @type {import("shiki").ShikiTransformer} */
const gruvboxContrast = {
  name: "gruvbox-contrast",
  span(node) {
    const { style } = node.properties;
    if (typeof style !== "string") return;
    node.properties.style = style.replace(/--shiki-(light|dark):(#[0-9a-f]{6})/gi, (match, theme, color) => {
      const fixed = TOKEN_FIXES[theme][color.toUpperCase()];
      return fixed ? `--shiki-${theme}:${fixed}` : match;
    });
  },
};

// https://astro.build/config
export default defineConfig({
  integrations: [mdx()],
  markdown: {
    shikiConfig: {
      // Both themes are emitted as CSS variables; src/styles/prose.css picks one per colour scheme.
      themes: { light: "gruvbox-light-hard", dark: "gruvbox-dark-hard" },
      defaultColor: false,
      transformers: [gruvboxContrast, asciiCodeFrame],
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});

import type { EmailColors, EmailTheme } from '../theme.ts';

export const theme: EmailTheme = {
  "colors": {
    "page": "#f8f9fa",
    "raised": "#fcfdfd",
    "text": "#1f282a",
    "muted": "#5f7074",
    "border": "#d4dcdd",
    "accent": "#b7a1f5",
    "accentOn": "#0b181c",
    "accentText": "#715ea3"
  },
  "font": "\"Mona Sans Variable\", \"Mona Sans\", system-ui, -apple-system, \"Segoe UI\", \"Roboto\", sans-serif",
  "fontSize": {
    "sm": "13px",
    "md": "15px",
    "xl": "20px"
  },
  "space": {
    "sm": "8px",
    "md": "16px",
    "lg": "32px"
  },
  "radius": {
    "button": "4px",
    "card": "6px"
  },
  "width": "640px"
};

export const productColors: Readonly<Record<string, EmailColors>> = {
  "gpool": {
    "page": "#f8f9f9",
    "raised": "#fcfdfd",
    "text": "#1e2925",
    "muted": "#5d7269",
    "border": "#d3ddd9",
    "accent": "#6fd7bd",
    "accentOn": "#0d1914",
    "accentText": "#077763"
  },
  "trading-bot": {
    "page": "#faf9fa",
    "raised": "#fdfcfd",
    "text": "#2a242d",
    "muted": "#76687a",
    "border": "#ddd8df",
    "accent": "#b55b11",
    "accentOn": "#fdfdfd",
    "accentText": "#a35316"
  },
  "cv": {
    "page": "#f9f9f9",
    "raised": "#fdfdfd",
    "text": "#25262a",
    "muted": "#6a6d74",
    "border": "#d9dadd",
    "accent": "#104aee",
    "accentOn": "#fdfdfd",
    "accentText": "#255ced"
  }
};

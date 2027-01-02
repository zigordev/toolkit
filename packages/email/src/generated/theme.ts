import type { EmailColors, EmailTheme } from '../theme.ts';

export const theme: EmailTheme = {
  "colors": {
    "page": "#f8f9fa",
    "raised": "#fcfdfd",
    "text": "#1f282a",
    "muted": "#5b6c71",
    "border": "#d4dcdd",
    "accent": "#b7a1f5",
    "accentOn": "#0b181c",
    "accentText": "#715ea3"
  },
  "font": "\"Mona Sans Variable\", \"Mona Sans\", system-ui, -apple-system, \"Segoe UI\", \"Roboto\", sans-serif",
  "fontSize": {
    "sm": "13px",
    "md": "15px",
    "xl": "20px",
    "code": "30px"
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
    "muted": "#596e65",
    "border": "#d3ddd9",
    "accent": "#6fd7bd",
    "accentOn": "#0d1914",
    "accentText": "#077763"
  },
  "trading-bot": {
    "page": "#faf9fa",
    "raised": "#fdfcfd",
    "text": "#2a242d",
    "muted": "#726576",
    "border": "#ddd8df",
    "accent": "#b55b11",
    "accentOn": "#fdfdfd",
    "accentText": "#a35316"
  },
  "cv": {
    "page": "#f9f9f9",
    "raised": "#fdfdfd",
    "text": "#25262a",
    "muted": "#66696f",
    "border": "#d9dadd",
    "accent": "#104aee",
    "accentOn": "#fdfdfd",
    "accentText": "#255ced"
  },
  "kini": {
    "page": "#f9f9f9",
    "raised": "#fdfdfd",
    "text": "#252728",
    "muted": "#67696c",
    "border": "#d9dadb",
    "accent": "#de1e1a",
    "accentOn": "#fdfdfd",
    "accentText": "#ca251f"
  },
  "mustache": {
    "page": "#f9f9f8",
    "raised": "#fdfdfc",
    "text": "#282621",
    "muted": "#6d695f",
    "border": "#dcdad5",
    "accent": "#04643c",
    "accentOn": "#fdfdfd",
    "accentText": "#307751"
  },
  "co-live": {
    "page": "#f9f9f8",
    "raised": "#fdfdfc",
    "text": "#2a2522",
    "muted": "#716860",
    "border": "#ddd9d6",
    "accent": "#f5b076",
    "accentOn": "#1d140d",
    "accentText": "#945c29"
  }
};

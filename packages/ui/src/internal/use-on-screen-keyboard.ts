import { useEffect, useState } from 'react';

const smallestKeyboard = 150;
const longestClose = 1000;

export function useOnScreenKeyboard(): boolean {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const page = document.documentElement;
    let width = 0;
    let fullHeight = 0;
    let closing: number | undefined;

    const measure = () => {
      const typing = document.activeElement?.matches(':read-write') ?? false;
      const height = view.height * view.scale;
      if (!typing || page.clientWidth !== width) fullHeight = 0;
      width = page.clientWidth;
      fullHeight = Math.max(fullHeight, page.clientHeight, height);
      setOpen(
        typing &&
          fullHeight - height > smallestKeyboard &&
          window.matchMedia('(pointer: coarse)').matches
      );
    };
    const measureLater = () => {
      window.clearTimeout(closing);
      closing = window.setTimeout(measure, longestClose);
    };

    measure();
    view.addEventListener('resize', measure);
    document.addEventListener('focusout', measureLater);
    return () => {
      view.removeEventListener('resize', measure);
      document.removeEventListener('focusout', measureLater);
      window.clearTimeout(closing);
    };
  }, []);

  return open;
}

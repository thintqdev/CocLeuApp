export function cn(...classes: (string | undefined | boolean)[]) {
  return classes.filter(Boolean).join(' ');
}

export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

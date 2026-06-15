const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const BOLD = '\x1b[1m';
const RESET = '\x1b[0m';

export function green(s: string): string {
  return GREEN + s + RESET;
}

export function red(s: string): string {
  return RED + s + RESET;
}

export function bold(s: string): string {
  return BOLD + s + RESET;
}

export function pass(s: string): string {
  return GREEN + '\u2713 ' + s + RESET;
}

export function fail(s: string): string {
  return RED + '\u2717 ' + s + RESET;
}

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * The shadcn class helper. It exists for one reason: the React Bits components
 * installed from the registry import it, and the registry overwrites those
 * files on reinstall, so the helper lives where they expect it rather than
 * being edited out of them.
 *
 * Nothing this build wrote uses it. The build's own styling is CSS in
 * app/globals.css and the per-piece stylesheets beside it.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

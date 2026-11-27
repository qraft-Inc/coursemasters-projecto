import { clsx, type ClassValue } from 'clsx'

/** Joins conditional class names. (No Tailwind here, so no tailwind-merge step is needed.) */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs)
}

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Ensure unique IDs
let idCounter = 0;
export function generateUniqueId() {
  return `el-${++idCounter}`;
}

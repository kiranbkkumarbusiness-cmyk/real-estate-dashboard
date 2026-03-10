import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatHandover(handover: string | undefined | null): string {
  if (!handover) return "Unknown";
  const normalized = handover.toString().trim();
  
  if (normalized.toLowerCase() === "ready to move" || normalized.toLowerCase() === "rtm") {
    return "Ready to Move";
  }
  
  // Try to parse as date if it looks like a valid date string (e.g., ISO string from Apps Script)
  const dateObj = new Date(normalized);
  if (!isNaN(dateObj.getTime()) && normalized.length > 5) {
    // Formatting as Month Year, ex: "Oct 2026"
    return dateObj.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  }
  
  return normalized;
}

export function parsePriceToNumber(priceStr: string | null | undefined): number {
  if (!priceStr) return 0;
  const str = priceStr.split('-')[0].trim().toLowerCase();
  let multiplier = 1;
  if (str.includes('cr') || str.includes('crore')) multiplier = 10000000;
  else if (str.includes('l') || str.includes('lac') || str.includes('lakh')) multiplier = 100000;
  else if (str.includes('k')) multiplier = 1000;
  const numMatch = str.match(/[\d.]+/);
  return numMatch ? parseFloat(numMatch[0]) * multiplier : 0;
}

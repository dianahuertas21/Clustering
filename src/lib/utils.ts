import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import * as math from 'mathjs';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateStats(data: any[], column: string) {
  const values = data.map(d => Number(d[column])).filter(v => !isNaN(v));
  if (values.length === 0) return null;

  return {
    mean: math.mean(values),
    median: math.median(values),
    std: math.std(values),
    min: math.min(values),
    max: math.max(values),
    p25: math.quantileSeq(values, 0.25),
    p75: math.quantileSeq(values, 0.75),
  };
}

export function standardize(values: number[]) {
  const mean = math.mean(values) as number;
  const std = Number(math.std(values));
  return values.map(v => (std === 0 ? 0 : (v - mean) / std));
}

export function minMaxScale(values: number[]) {
  const min = math.min(values);
  const max = math.max(values);
  const range = max - min;
  return values.map(v => (range === 0 ? 0 : (v - min) / range));
}

export function robustScale(values: number[]) {
  const median = math.median(values);
  const q25 = math.quantileSeq(values, 0.25) as number;
  const q75 = math.quantileSeq(values, 0.75) as number;
  const iqr = q75 - q25;
  return values.map(v => (iqr === 0 ? 0 : (v - median) / iqr));
}

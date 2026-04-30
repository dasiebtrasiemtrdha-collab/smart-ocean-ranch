export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const round = (value: number, digits = 2) => Number(value.toFixed(digits));
export const average = (values: number[]) => values.length ? values.reduce((sum, item) => sum + item, 0) / values.length : 0;
export const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)];
export const jitter = (value: number, step: number, min: number, max: number, digits = 2) => round(clamp(value + (Math.random() - 0.5) * step, min, max), digits);

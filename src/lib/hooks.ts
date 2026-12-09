import { useCallback, useEffect, useState } from "react";

/** False during the static render and hydration, true once running in the browser. */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

/** A value computed only in the browser (dates, random numbers, storage), with a fixed server value. */
export function useClientValue<T>(compute: () => T, serverValue: T): T {
  const [value, setValue] = useState<T>(serverValue);
  useEffect(() => setValue(compute()), []); // eslint-disable-line react-hooks/exhaustive-deps
  return value;
}

/**
 * Subtraction captcha used by the legacy forms: a two-digit number minus a
 * number no larger than it, so the answer is never negative.
 */
export function useSubtractionCaptcha() {
  const [challenge, setChallenge] = useState<{ a: number; b: number } | null>(null);
  const refresh = useCallback(() => {
    const a = Math.floor(Math.random() * 90) + 10;
    const b = Math.floor(Math.random() * (a + 1));
    setChallenge({ a, b });
  }, []);
  useEffect(() => refresh(), [refresh]);
  const check = (input: string) => challenge !== null && Number(input) === challenge.a - challenge.b;
  const question = (prefix: string) => (challenge ? `${prefix}: ${challenge.a} − ${challenge.b} = ` : `${prefix}: `);
  return { challenge, refresh, check, question };
}

import { useRef } from 'react';

export function useIdempotencyKey() {
  const keyRef = useRef<string>(crypto.randomUUID());

  function rotate() {
    keyRef.current = crypto.randomUUID();
    return keyRef.current;
  }

  return { key: keyRef.current, rotate };
}

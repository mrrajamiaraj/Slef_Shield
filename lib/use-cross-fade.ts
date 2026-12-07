"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Layers for a cross-fade between values: when `value` changes, the new layer is added on top
 * (and fades in via `.terminal-fade-in`); the old one is dropped once the fade is over.
 */
export function useCrossFade<T>(value: T, ms = 320) {
  const next = useRef(0);
  const [layers, setLayers] = useState([{ value, key: 0 }]);

  useEffect(() => {
    setLayers((ls) => (ls[ls.length - 1].value === value ? ls : [...ls.slice(-1), { value, key: ++next.current }]));
  }, [value]);

  useEffect(() => {
    if (layers.length < 2) return;
    const id = window.setTimeout(() => setLayers((ls) => ls.slice(-1)), ms);
    return () => window.clearTimeout(id);
  }, [layers, ms]);

  return layers;
}

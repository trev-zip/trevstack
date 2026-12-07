import { createSignal, onSettled } from "solid-js";

export function createMediaQuery(query: string) {
  const mql = window.matchMedia(query);
  const [matches, setMatches] = createSignal(mql.matches);

  onSettled(() => {
    const handler = (event: MediaQueryListEvent) => setMatches(event.matches);
    mql.addEventListener("change", handler);
    // The query may have changed between creation and now, before the listener was added.
    setMatches(mql.matches);
    return () => mql.removeEventListener("change", handler);
  });

  return matches;
}

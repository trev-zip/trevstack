import { Effect } from "effect";
import { createMemo, onCleanup, type Accessor } from "solid-js";

/**
 * The result of `fetcher` for the current value of `source`, pending under `<Loading>` until it
 * arrives. A request that a newer one replaces before it finishes, or that is still running when
 * the component is cleaned up, is interrupted.
 */
export function createEffectResource<R, A, E>(
  source: Accessor<R>,
  fetcher: (req: R) => Effect.Effect<A, E>,
): Accessor<A> {
  return createMemo(() => {
    const req = source();
    const controller = new AbortController();
    onCleanup(() => controller.abort());
    return Effect.runPromise(fetcher(req), { signal: controller.signal });
  });
}

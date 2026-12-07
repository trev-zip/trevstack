import { Effect } from "effect";
import { createRoot, createSignal, flush } from "solid-js";
import { expect, test, vi } from "vitest";

import { createEffectResource } from "./resource.ts";

test("a request that a newer one replaces is interrupted", async () => {
  const interrupted: number[] = [];
  const [id, setId] = createSignal(1);
  const dispose = createRoot((dispose) => {
    createEffectResource(id, (req) =>
      Effect.never.pipe(Effect.onInterrupt(() => Effect.sync(() => interrupted.push(req)))),
    );
    return dispose;
  });
  flush();

  setId(2);
  flush();
  await vi.waitFor(() => expect(interrupted).toEqual([1]));

  dispose();
  await vi.waitFor(() => expect(interrupted).toEqual([1, 2]));
});

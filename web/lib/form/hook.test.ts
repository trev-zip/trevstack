import { createRoot, flush } from "solid-js";
import { expect, test, vi } from "vitest";

import { useForm } from "./hook.tsx";

test("changes to several fields in one event are all kept and submitted", async () => {
  const submitted: object[] = [];
  const form = createRoot(() =>
    useForm({
      defaultValues: {} as { x?: number; y?: number },
      onSubmit: ({ value }) => {
        submitted.push(value);
      },
    }),
  );

  form.field("x").handleChange(0.25);
  form.field("y").handleChange(0.75);
  await form.handleSubmit();

  expect(submitted).toEqual([{ x: 0.25, y: 0.75 }]);
});

test("isSubmitting is true while onSubmit runs and false once it settles", async () => {
  let finish!: () => void;
  const form = createRoot(() =>
    useForm({
      defaultValues: { x: 1 },
      onSubmit: () => new Promise<void>((resolve) => (finish = resolve)),
    }),
  );

  const submitted = form.handleSubmit();
  await vi.waitFor(() => {
    flush();
    expect(form.isSubmitting()).toBe(true);
  });
  expect(form.canSubmit()).toBe(false);

  finish();
  expect(await submitted).toBe(true);
  await vi.waitFor(() => {
    flush();
    expect(form.isSubmitting()).toBe(false);
  });
});

test("isSubmitting is false again after onSubmit fails", async () => {
  const form = createRoot(() =>
    useForm({
      defaultValues: { x: 1 },
      onSubmit: () => Promise.reject(new Error("failed")),
    }),
  );

  await expect(form.handleSubmit()).rejects.toThrow("failed");
  await vi.waitFor(() => {
    flush();
    expect(form.isSubmitting()).toBe(false);
  });
});

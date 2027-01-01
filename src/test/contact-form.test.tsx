import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useContactForm } from "@/hooks/useContactForm";

const answer = (status: number) => vi.fn().mockResolvedValue({ status, ok: status === 200 });

async function send(fetch: ReturnType<typeof vi.fn>, fields: Record<string, string>) {
  vi.stubGlobal("fetch", fetch);
  const hook = renderHook(() => useContactForm());
  act(() => { for (const [k, v] of Object.entries(fields)) hook.result.current.setField(k as "name", v); });
  await act(() => hook.result.current.submit());
  return hook.result.current;
}

const good = { name: "Asha", email: "asha@example.com", message: "Hello" };

describe("the contact form", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("asks for a valid address before sending anything", async () => {
    const fetch = answer(200);
    const form = await send(fetch, { ...good, email: "asha" });
    expect(form.status).toBe("error");
    expect(form.errors.email).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("clears the fields once delivery is confirmed", async () => {
    const fetch = answer(200);
    const form = await send(fetch, good);
    expect(fetch).toHaveBeenCalledWith("/api/contact", expect.objectContaining({ method: "POST" }));
    expect(form.status).toBe("success");
    expect(form.values.message).toBe("");
  });

  it("keeps what was written when delivery fails or is rate limited", async () => {
    const failed = await send(answer(500), good);
    expect([failed.status, failed.values.message]).toEqual(["error", "Hello"]);
    const limited = await send(answer(429), good);
    expect([limited.status, limited.values.message]).toEqual(["rate_limited", "Hello"]);
  });

  it("drops a filled honeypot without calling the server", async () => {
    const fetch = answer(200);
    const form = await send(fetch, { ...good, website: "http://spam.example" });
    expect(form.status).toBe("success");
    expect(fetch).not.toHaveBeenCalled();
  });
});

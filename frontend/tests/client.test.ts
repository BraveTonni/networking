import { describe, expect, it } from "vitest";
import { setAuthToken, loadStoredToken } from "@/shared/api/client";

describe("api client auth", () => {
  it("сохраняет и загружает токен (если localStorage доступен)", () => {
    if (typeof window === "undefined" || typeof window.localStorage === "undefined") {
      return;
    }
    setAuthToken("secret-token");
    expect(loadStoredToken()).toBe("secret-token");
    setAuthToken(null);
    expect(loadStoredToken()).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { parseSocialLinks, serializeSocialLinks } from "@/shared/lib/social";

describe("parseSocialLinks", () => {
  it("пустая строка", () => {
    expect(parseSocialLinks("")).toBeNull();
    expect(parseSocialLinks("   ")).toBeNull();
  });

  it("разбор строк", () => {
    expect(parseSocialLinks("telegram: @ivan\nlinkedin: https://linkedin.com/in/ivan")).toEqual({
      telegram: "@ivan",
      linkedin: "https://linkedin.com/in/ivan",
    });
    expect(parseSocialLinks("justname")).toEqual({ justname: "" });
  });
});

describe("serializeSocialLinks", () => {
  it("сериализация", () => {
    expect(serializeSocialLinks({ telegram: "@ivan", linkedin: "url" })).toBe("telegram: @ivan\nlinkedin: url");
  });
  it("null", () => {
    expect(serializeSocialLinks(null)).toBe("");
  });
});

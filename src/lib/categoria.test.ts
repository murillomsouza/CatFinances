import { describe, expect, it } from "vitest";
import { lerEmoji } from "./categoria";

describe("lerEmoji", () => {
  it("aceita um emoji, com ou sem espaços ao redor", () => {
    expect(lerEmoji("🛵")).toBe("🛵");
    expect(lerEmoji("  🍔 ")).toBe("🍔");
    expect(lerEmoji("❤️")).toBe("❤️");
  });
  it("vazio vira a patinha", () => {
    expect(lerEmoji("")).toBe("🐾");
    expect(lerEmoji("   ")).toBe("🐾");
  });
  it("recusa letras, números e mais de um emoji", () => {
    expect(lerEmoji("a")).toBeNull();
    expect(lerEmoji("ab")).toBeNull();
    expect(lerEmoji("1")).toBeNull();
    expect(lerEmoji("🍔🍕")).toBeNull();
  });
});

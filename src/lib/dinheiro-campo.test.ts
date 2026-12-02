import { describe, expect, it } from "vitest";
import { centavosParaCampo, parseValor } from "./dinheiro";

describe("centavosParaCampo", () => {
  it("formata com vírgula e dois dígitos", () => {
    expect(centavosParaCampo(104111)).toBe("1041,11");
    expect(centavosParaCampo(100)).toBe("1,00");
    expect(centavosParaCampo(5)).toBe("0,05");
    expect(centavosParaCampo(484890)).toBe("4848,90");
  });
  it("ida e volta: o que sai do campo volta igual", () => {
    for (const centavos of [1, 99, 100, 790, 123456, 9_999_999_999]) {
      expect(parseValor(centavosParaCampo(centavos))).toBe(centavos);
    }
  });
});

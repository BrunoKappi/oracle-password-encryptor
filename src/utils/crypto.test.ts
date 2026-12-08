import { describe, expect, it } from "vitest";
import { decryptPassword, encryptPassword } from "./crypto";

describe("crypto (AES-256-CBC + ISO 10126 + Base64 + Base64Url)", () => {
  describe("vetores de referencia conhecidos", () => {
    it("descriptografa senha numerica curta", () => {
      expect(decryptPassword("M3E0Z0N2YmJLUzBVL0xNbWl3ZDVBZz09")).toBe("123456");
    });

    it("descriptografa senha com letras, numeros e simbolos", () => {
      expect(decryptPassword("bk01YnRSb3JBM2FnRXFYWDZndldWQT09")).toBe("Senha@2026!");
    });

    it("descriptografa senha de exatamente 16 bytes (bloco completo de padding ISO 10126)", () => {
      expect(
        decryptPassword("ZmFwc2JtUE5PY2xZRkRCZmd0aFA1WHNNd216QkJPbXdWUDFaMzlmN0FOVT0")
      ).toBe("1234567890123456");
    });

    it("descriptografa senha com caracteres UTF-8 multibyte e acentuacao", () => {
      expect(
        decryptPassword("bW4wYW1XblowSjNrVVFRWmIzcVVKVEd1TEd2UUFGZWVtQ0NqL3JmM1NaMD0")
      ).toBe("Ação#Oracle_123");
    });
  });

  describe("ida e volta (encryptPassword -> decryptPassword)", () => {
    it("preserva senhas curtas", () => {
      const input = "abc123";
      expect(decryptPassword(encryptPassword(input))).toBe(input);
    });

    it("preserva senhas com exatamente 16 bytes", () => {
      const input = "1234567890123456";
      expect(decryptPassword(encryptPassword(input))).toBe(input);
    });

    it("preserva senhas longas com caracteres especiais e UTF-8 multibyte", () => {
      const input = "Oracl3!@#$_SenhaMuitoLonga_ComAcentuação_ÉÀÇÕÜ_2026+=/";
      expect(decryptPassword(encryptPassword(input))).toBe(input);
    });
  });

  describe("regras de formato e comportamento", () => {
    it("retorna string vazia para entrada vazia", () => {
      expect(encryptPassword("")).toBe("");
      expect(decryptPassword("")).toBe("");
    });

    it("nao contem caracteres '+', '/' ou '=' na saida Base64Url", () => {
      const samples = [
        "123456",
        "Senha@2026!",
        "1234567890123456",
        "Ação#Oracle_123",
        "UmaSenhaExtremamenteLongaComSimbolos!@#$%^&*()_+-=[]{}|;:',.<>/?",
      ];

      for (const sample of samples) {
        const encrypted = encryptPassword(sample);
        expect(encrypted).not.toMatch(/[+/=]/);
        expect(encrypted).toMatch(/^[A-Za-z0-9_-]+$/);
      }
    });

    it("gera saidas distintas em chamadas consecutivas devido ao padding aleatorio ISO 10126", () => {
      const secret = "Senha@2026!";
      const first = encryptPassword(secret);
      const second = encryptPassword(secret);

      expect(first).not.toBe(second);
      expect(decryptPassword(first)).toBe(secret);
      expect(decryptPassword(second)).toBe(secret);
    });

    it("lanca erro para entrada Base64Url com comprimento invalido", () => {
      expect(() => decryptPassword("a")).toThrow("Entrada Base64Url invalida.");
    });
  });
});

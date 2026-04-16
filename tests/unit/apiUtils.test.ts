import { describe, it, expect } from "vitest";
import { normalizePagedResponse, mapEnumValue } from "@/lib/apiUtils";

// ─────────────────────────────────────────────────────────────────────────────
// normalizePagedResponse
// ─────────────────────────────────────────────────────────────────────────────

describe("normalizePagedResponse", () => {
  it("normaliza resposta em formato array puro", () => {
    const raw = [{ id: "1" }, { id: "2" }];
    const result = normalizePagedResponse(raw);
    expect(result.items).toHaveLength(2);
    expect(result.total).toBe(2);
    expect(result.page).toBe(1);
  });

  it("normaliza resposta com chaves camelCase", () => {
    const raw = { items: [{ id: "1" }], total: 10, page: 2, pageSize: 5 };
    const result = normalizePagedResponse(raw);
    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(10);
    expect(result.page).toBe(2);
    expect(result.pageSize).toBe(5);
  });

  it("normaliza resposta com chaves PascalCase (backend .NET)", () => {
    const raw = { Items: [{ id: "1" }, { id: "2" }], TotalCount: 20, Page: 1, PageSize: 8 };
    const result = normalizePagedResponse(raw);
    expect(result.items).toHaveLength(2);
    expect(result.total).toBe(20);
  });

  it("retorna estrutura vazia quando recebe null/undefined", () => {
    const result = normalizePagedResponse(null);
    expect(result.items).toEqual([]);
    expect(result.total).toBe(0);
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(10);
  });

  it("retorna estrutura vazia quando recebe objeto sem itens", () => {
    const result = normalizePagedResponse({});
    expect(result.items).toEqual([]);
  });

  it("usa chave 'data' como fallback para items", () => {
    const raw = { data: [{ id: "1" }], total: 1 };
    const result = normalizePagedResponse(raw);
    expect(result.items).toHaveLength(1);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// mapEnumValue
// ─────────────────────────────────────────────────────────────────────────────

describe("mapEnumValue", () => {
  const map = { "0": "Despesa", "1": "Receita", "2": "Ambas" };

  it("mapeia valor numérico para string correta", () => {
    expect(mapEnumValue(map, 0)).toBe("Despesa");
    expect(mapEnumValue(map, 1)).toBe("Receita");
    expect(mapEnumValue(map, 2)).toBe("Ambas");
  });

  it("retorna string do próprio valor quando não encontrado no mapa", () => {
    expect(mapEnumValue(map, 99)).toBe("99");
  });

  it("aceita valor em string numérica", () => {
    expect(mapEnumValue(map, "0")).toBe("Despesa");
  });
});

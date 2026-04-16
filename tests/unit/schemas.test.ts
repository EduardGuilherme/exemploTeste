import { describe, it, expect } from "vitest";
import { pessoaSchema, categoriaSchema, transacaoSchema } from "@/lib/schemas";
import { TipoTransacao, Finalidade } from "@/types/domain";

// ─────────────────────────────────────────────────────────────────────────────
// pessoaSchema
// ─────────────────────────────────────────────────────────────────────────────

describe("pessoaSchema", () => {
  it("valida dados corretos", () => {
    const result = pessoaSchema.safeParse({
      nome: "João Silva",
      dataNascimento: new Date("1990-01-01"),
    });
    expect(result.success).toBe(true);
  });

  it("rejeita nome vazio", () => {
    const result = pessoaSchema.safeParse({
      nome: "",
      dataNascimento: new Date("1990-01-01"),
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Nome é obrigatório");
  });

  it("rejeita nome com mais de 200 caracteres", () => {
    const result = pessoaSchema.safeParse({
      nome: "A".repeat(201),
      dataNascimento: new Date("1990-01-01"),
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Nome deve ter no máximo 200 caracteres");
  });

  it("rejeita quando dataNascimento está ausente", () => {
    const result = pessoaSchema.safeParse({ nome: "João" });
    expect(result.success).toBe(false);
  });

  it("aceita nome com exatamente 200 caracteres", () => {
    const result = pessoaSchema.safeParse({
      nome: "A".repeat(200),
      dataNascimento: new Date("1990-01-01"),
    });
    expect(result.success).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// categoriaSchema
// ─────────────────────────────────────────────────────────────────────────────

describe("categoriaSchema", () => {
  it("valida categoria de despesa", () => {
    const result = categoriaSchema.safeParse({
      descricao: "Alimentação",
      finalidade: Finalidade.Despesa,
    });
    expect(result.success).toBe(true);
  });

  it("valida categoria de receita", () => {
    const result = categoriaSchema.safeParse({
      descricao: "Salário",
      finalidade: Finalidade.Receita,
    });
    expect(result.success).toBe(true);
  });

  it("valida categoria de finalidade ambas", () => {
    const result = categoriaSchema.safeParse({
      descricao: "Investimento",
      finalidade: Finalidade.Ambas,
    });
    expect(result.success).toBe(true);
  });

  it("rejeita descrição vazia", () => {
    const result = categoriaSchema.safeParse({
      descricao: "",
      finalidade: Finalidade.Despesa,
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Descrição é obrigatória");
  });

  it("rejeita descrição com mais de 200 caracteres", () => {
    const result = categoriaSchema.safeParse({
      descricao: "X".repeat(201),
      finalidade: Finalidade.Despesa,
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Descrição deve ter no máximo 200 caracteres");
  });

  it("rejeita finalidade inválida", () => {
    const result = categoriaSchema.safeParse({
      descricao: "Teste",
      finalidade: 99,
    });
    expect(result.success).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// transacaoSchema
// ─────────────────────────────────────────────────────────────────────────────

describe("transacaoSchema", () => {
  const validData = {
    descricao: "Compra mercado",
    valor: 150.0,
    tipo: TipoTransacao.Despesa,
    categoriaId: "cat-1",
    pessoaId: "pessoa-1",
    data: new Date("2024-01-15"),
  };

  it("valida transação de despesa correta", () => {
    const result = transacaoSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("valida transação de receita correta", () => {
    const result = transacaoSchema.safeParse({
      ...validData,
      tipo: TipoTransacao.Receita,
    });
    expect(result.success).toBe(true);
  });

  it("rejeita valor zero", () => {
    const result = transacaoSchema.safeParse({ ...validData, valor: 0 });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Valor deve ser positivo");
  });

  it("rejeita valor negativo", () => {
    const result = transacaoSchema.safeParse({ ...validData, valor: -50 });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Valor deve ser positivo");
  });

  it("rejeita descrição vazia", () => {
    const result = transacaoSchema.safeParse({ ...validData, descricao: "" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Descrição é obrigatória");
  });

  it("rejeita categoriaId vazia", () => {
    const result = transacaoSchema.safeParse({ ...validData, categoriaId: "" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Categoria é obrigatória");
  });

  it("rejeita pessoaId vazia", () => {
    const result = transacaoSchema.safeParse({ ...validData, pessoaId: "" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Pessoa é obrigatória");
  });

  it("rejeita quando data está ausente", () => {
    const { data: _data, ...rest } = validData;
    const result = transacaoSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });
});

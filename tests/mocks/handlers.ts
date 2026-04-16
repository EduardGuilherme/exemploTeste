import { http, HttpResponse } from "msw";

const BASE_URL = "http://localhost:5000/api/v1.0";

// ── Pessoas ──────────────────────────────────────────────────────────────────

export const pessoaHandlers = [
  http.get(`${BASE_URL}/pessoas`, () => {
    return HttpResponse.json({
      items: [
        { id: "1", nome: "João Silva", dataNascimento: "1990-05-15T00:00:00", idade: 34 },
        { id: "2", nome: "Maria Menor", dataNascimento: "2010-01-01T00:00:00", idade: 15 },
      ],
      total: 2,
      page: 1,
      pageSize: 8,
    });
  }),

  http.post(`${BASE_URL}/pessoas`, () => {
    return HttpResponse.json(
      { id: "3", nome: "Novo Usuário", dataNascimento: "1995-03-20T00:00:00", idade: 29 },
      { status: 201 }
    );
  }),

  http.put(`${BASE_URL}/pessoas/:id`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.delete(`${BASE_URL}/pessoas/:id`, () => {
    return new HttpResponse(null, { status: 204 });
  }),
];

// ── Categorias ───────────────────────────────────────────────────────────────

export const categoriaHandlers = [
  http.get(`${BASE_URL}/categorias`, () => {
    return HttpResponse.json({
      items: [
        { id: "cat-1", descricao: "Alimentação", finalidade: 0 },   // 0 = Despesa
        { id: "cat-2", descricao: "Salário",      finalidade: 1 },   // 1 = Receita
        { id: "cat-3", descricao: "Investimento", finalidade: 2 },   // 2 = Ambas
      ],
      total: 3,
      page: 1,
      pageSize: 8,
    });
  }),

  http.post(`${BASE_URL}/categorias`, () => {
    return HttpResponse.json(
      { id: "cat-4", descricao: "Nova Categoria", finalidade: 0 },
      { status: 201 }
    );
  }),
];

// ── Transações ───────────────────────────────────────────────────────────────

export const transacaoHandlers = [
  http.get(`${BASE_URL}/transacoes`, () => {
    return HttpResponse.json({
      items: [
        {
          id: "tx-1",
          descricao: "Compra mercado",
          valor: 250.0,
          tipo: 0, // 0 = Despesa
          categoriaId: "cat-1",
          pessoaId: "1",
          data: "2024-01-15T00:00:00",
        },
        {
          id: "tx-2",
          descricao: "Salário mensal",
          valor: 5000.0,
          tipo: 1, // 1 = Receita
          categoriaId: "cat-2",
          pessoaId: "1",
          data: "2024-01-05T00:00:00",
        },
      ],
      total: 2,
      page: 1,
      pageSize: 8,
    });
  }),

  http.post(`${BASE_URL}/transacoes`, () => {
    return HttpResponse.json(
      {
        id: "tx-3",
        descricao: "Nova Transação",
        valor: 100.0,
        tipo: 0,
        categoriaId: "cat-1",
        pessoaId: "1",
        data: new Date().toISOString(),
      },
      { status: 201 }
    );
  }),
];

// ── Totais ───────────────────────────────────────────────────────────────────

export const totaisHandlers = [
  http.get(`${BASE_URL}/totais/pessoas`, () => {
    return HttpResponse.json({
      items: [
        { pessoaId: "1", nome: "João Silva", totalReceitas: 5000, totalDespesas: 250, saldo: 4750 },
      ],
      total: 1,
      page: 1,
      pageSize: 8,
    });
  }),

  http.get(`${BASE_URL}/totais/categorias`, () => {
    return HttpResponse.json({
      items: [
        { descricao: "Alimentação", totalReceitas: 0,    totalDespesas: 250,  saldo: -250 },
        { descricao: "Salário",     totalReceitas: 5000, totalDespesas: 0,    saldo: 5000 },
      ],
      total: 2,
      page: 1,
      pageSize: 10,
    });
  }),
];

export const handlers = [
  ...pessoaHandlers,
  ...categoriaHandlers,
  ...transacaoHandlers,
  ...totaisHandlers,
];

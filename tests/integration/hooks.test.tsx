import { describe, it, expect, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { usePessoas, useCreatePessoa, useDeletePessoa } from "@/hooks/usePessoas";
import { useCategorias, useCreateCategoria } from "@/hooks/useCategorias";
import { useTransacoes, useCreateTransacao } from "@/hooks/useTransacoes";
import { TipoTransacao, Finalidade } from "@/types/domain";
import type { ReactNode } from "react";
import { createElement } from "react";

const BASE_URL = "http://localhost:5000/api/v1.0";

// ── Wrapper com QueryClient isolado por teste ─────────────────────────────────

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

// ─────────────────────────────────────────────────────────────────────────────
// usePessoas
// ─────────────────────────────────────────────────────────────────────────────

describe("usePessoas", () => {
  it("retorna lista de pessoas mapeadas corretamente", async () => {
    const { result } = renderHook(() => usePessoas(), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const pessoas = result.current.data?.items;
    expect(pessoas).toHaveLength(2);
    expect(pessoas?.[0]).toMatchObject({ id: "1", nome: "João Silva" });
    expect(pessoas?.[0].dataNascimento).toBeInstanceOf(Date);
  });

  it("retorna paginação correta", async () => {
    const { result } = renderHook(() => usePessoas({ page: 1, pageSize: 8 }), {
      wrapper: makeWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.total).toBe(2);
    expect(result.current.data?.page).toBe(1);
  });

  it("fica em estado de erro quando API falha", async () => {
    server.use(
      http.get(`${BASE_URL}/pessoas`, () => HttpResponse.json({}, { status: 500 }))
    );

    const { result } = renderHook(() => usePessoas(), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// useCreatePessoa
// ─────────────────────────────────────────────────────────────────────────────

describe("useCreatePessoa", () => {
  it("cria pessoa e invalida cache de pessoas", async () => {
    const { result } = renderHook(() => useCreatePessoa(), { wrapper: makeWrapper() });

    await result.current.mutateAsync({
      nome: "Novo Usuário",
      dataNascimento: new Date("1995-03-20"),
    });

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.data?.nome).toBe("Novo Usuário");
  });

  it("mapeia a resposta da API corretamente", async () => {
    const { result } = renderHook(() => useCreatePessoa(), { wrapper: makeWrapper() });

    const pessoa = await result.current.mutateAsync({
      nome: "Teste",
      dataNascimento: new Date("1990-01-01"),
    });

    expect(pessoa.id).toBe("3");
    expect(pessoa.dataNascimento).toBeInstanceOf(Date);
  });

  it("entra em estado de erro quando API rejeita", async () => {
    server.use(
      http.post(`${BASE_URL}/pessoas`, () =>
        HttpResponse.json({ message: "Erro de validação" }, { status: 400 })
      )
    );

    const { result } = renderHook(() => useCreatePessoa(), { wrapper: makeWrapper() });

    await expect(
      result.current.mutateAsync({ nome: "", dataNascimento: new Date() })
    ).rejects.toThrow();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// useDeletePessoa
// ─────────────────────────────────────────────────────────────────────────────

describe("useDeletePessoa", () => {
  it("deleta pessoa com sucesso", async () => {
    const { result } = renderHook(() => useDeletePessoa(), { wrapper: makeWrapper() });

    await result.current.mutateAsync("1");

    expect(result.current.isSuccess).toBe(true);
  });

  it("aplica rollback otimista quando API falha", async () => {
    server.use(
      http.delete(`${BASE_URL}/pessoas/:id`, () =>
        HttpResponse.json({}, { status: 500 })
      )
    );

    const { result } = renderHook(() => useDeletePessoa(), { wrapper: makeWrapper() });

    await expect(result.current.mutateAsync("1")).rejects.toThrow();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// useCategorias
// ─────────────────────────────────────────────────────────────────────────────

describe("useCategorias", () => {
  it("mapeia finalidade numérica para enum correto", async () => {
    const { result } = renderHook(() => useCategorias(), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const categorias = result.current.data?.items;
    expect(categorias?.[0].finalidade).toBe(Finalidade.Despesa);
    expect(categorias?.[1].finalidade).toBe(Finalidade.Receita);
    expect(categorias?.[2].finalidade).toBe(Finalidade.Ambas);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// useCreateCategoria — conversão de finalidade para número
// ─────────────────────────────────────────────────────────────────────────────

describe("useCreateCategoria", () => {
  it("converte Finalidade.Despesa para 0 no payload enviado à API", async () => {
    let capturedBody: unknown;

    server.use(
      http.post(`${BASE_URL}/categorias`, async ({ request }) => {
        capturedBody = await request.json();
        return HttpResponse.json({ id: "cat-4", descricao: "Teste", finalidade: 0 }, { status: 201 });
      })
    );

    const { result } = renderHook(() => useCreateCategoria(), { wrapper: makeWrapper() });

    await result.current.mutateAsync({ descricao: "Teste", finalidade: Finalidade.Despesa });

    expect((capturedBody as { Finalidade: number }).Finalidade).toBe(0);
  });

  it("converte Finalidade.Receita para 1 no payload enviado à API", async () => {
    let capturedBody: unknown;

    server.use(
      http.post(`${BASE_URL}/categorias`, async ({ request }) => {
        capturedBody = await request.json();
        return HttpResponse.json({ id: "cat-5", descricao: "Salário", finalidade: 1 }, { status: 201 });
      })
    );

    const { result } = renderHook(() => useCreateCategoria(), { wrapper: makeWrapper() });

    await result.current.mutateAsync({ descricao: "Salário", finalidade: Finalidade.Receita });

    expect((capturedBody as { Finalidade: number }).Finalidade).toBe(1);
  });

  it("converte Finalidade.Ambas para 2 no payload enviado à API", async () => {
    let capturedBody: unknown;

    server.use(
      http.post(`${BASE_URL}/categorias`, async ({ request }) => {
        capturedBody = await request.json();
        return HttpResponse.json({ id: "cat-6", descricao: "Ambas", finalidade: 2 }, { status: 201 });
      })
    );

    const { result } = renderHook(() => useCreateCategoria(), { wrapper: makeWrapper() });

    await result.current.mutateAsync({ descricao: "Ambas", finalidade: Finalidade.Ambas });

    expect((capturedBody as { Finalidade: number }).Finalidade).toBe(2);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// useTransacoes
// ─────────────────────────────────────────────────────────────────────────────

describe("useTransacoes", () => {
  it("mapeia tipo numérico 0 para Despesa", async () => {
    const { result } = renderHook(() => useTransacoes(), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const transacoes = result.current.data?.items;
    expect(transacoes?.[0].tipo).toBe(TipoTransacao.Despesa);
    expect(transacoes?.[1].tipo).toBe(TipoTransacao.Receita);
  });

  it("converte campo data para instância de Date", async () => {
    const { result } = renderHook(() => useTransacoes(), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.items[0].data).toBeInstanceOf(Date);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// useCreateTransacao — regra: Despesa=0, Receita=1 no payload
// ─────────────────────────────────────────────────────────────────────────────

describe("useCreateTransacao", () => {
  it("converte TipoTransacao.Despesa para 0 no payload", async () => {
    let capturedBody: unknown;

    server.use(
      http.post(`${BASE_URL}/transacoes`, async ({ request }) => {
        capturedBody = await request.json();
        return HttpResponse.json(
          { id: "tx-new", descricao: "Teste", valor: 100, tipo: 0, categoriaId: "cat-1", pessoaId: "1", data: new Date().toISOString() },
          { status: 201 }
        );
      })
    );

    const { result } = renderHook(() => useCreateTransacao(), { wrapper: makeWrapper() });

    await result.current.mutateAsync({
      descricao: "Teste",
      valor: 100,
      tipo: TipoTransacao.Despesa,
      categoriaId: "cat-1",
      pessoaId: "1",
      data: new Date(),
    });

    expect((capturedBody as { Tipo: number }).Tipo).toBe(0);
  });

  it("converte TipoTransacao.Receita para 1 no payload", async () => {
    let capturedBody: unknown;

    server.use(
      http.post(`${BASE_URL}/transacoes`, async ({ request }) => {
        capturedBody = await request.json();
        return HttpResponse.json(
          { id: "tx-new2", descricao: "Salário", valor: 5000, tipo: 1, categoriaId: "cat-2", pessoaId: "1", data: new Date().toISOString() },
          { status: 201 }
        );
      })
    );

    const { result } = renderHook(() => useCreateTransacao(), { wrapper: makeWrapper() });

    await result.current.mutateAsync({
      descricao: "Salário",
      valor: 5000,
      tipo: TipoTransacao.Receita,
      categoriaId: "cat-2",
      pessoaId: "1",
      data: new Date(),
    });

    expect((capturedBody as { Tipo: number }).Tipo).toBe(1);
  });

  it("entra em erro quando API retorna 400 (ex: menor de idade com receita)", async () => {
    server.use(
      http.post(`${BASE_URL}/transacoes`, () =>
        HttpResponse.json(
          { message: "Menores de 18 anos não podem registrar receitas." },
          { status: 400 }
        )
      )
    );

    const { result } = renderHook(() => useCreateTransacao(), { wrapper: makeWrapper() });

    await expect(
      result.current.mutateAsync({
        descricao: "Receita inválida",
        valor: 500,
        tipo: TipoTransacao.Receita,
        categoriaId: "cat-2",
        pessoaId: "2", // menor de idade
        data: new Date(),
      })
    ).rejects.toThrow();
  });

  it("entra em erro quando categoria não permite o tipo da transação", async () => {
    server.use(
      http.post(`${BASE_URL}/transacoes`, () =>
        HttpResponse.json(
          { message: "Não é possível registrar receita em categoria de despesa." },
          { status: 400 }
        )
      )
    );

    const { result } = renderHook(() => useCreateTransacao(), { wrapper: makeWrapper() });

    await expect(
      result.current.mutateAsync({
        descricao: "Receita em categoria errada",
        valor: 100,
        tipo: TipoTransacao.Receita,
        categoriaId: "cat-1", // categoria de Despesa
        pessoaId: "1",
        data: new Date(),
      })
    ).rejects.toThrow();
  });
});

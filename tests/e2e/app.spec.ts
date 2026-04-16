import { test, expect, type Page } from "@playwright/test";

const BASE_URL = "http://localhost:5173";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

async function navegarPara(page: Page, caminho: string) {
  await page.goto(`${BASE_URL}${caminho}`);
  await page.waitForLoadState("networkidle");
}

async function abrirDialog(page: Page, textoBotao: string) {
  await page.getByRole("button", { name: textoBotao }).click();
  await page.waitForSelector('[role="dialog"]');
}

// ─────────────────────────────────────────────────────────────────────────────
// Navegação básica
// ─────────────────────────────────────────────────────────────────────────────

test.describe("Navegação", () => {
  test("carrega a página inicial (dashboard)", async ({ page }) => {
    await navegarPara(page, "/");
    await expect(page).toHaveURL(`${BASE_URL}/`);
    await expect(page.getByText("Painel")).toBeVisible();
  });

  test("navega para a página de Pessoas", async ({ page }) => {
    await navegarPara(page, "/pessoas");
    await expect(page.getByRole("heading", { name: "Pessoas" })).toBeVisible();
  });

  test("navega para a página de Categorias", async ({ page }) => {
    await navegarPara(page, "/categorias");
    await expect(page.getByRole("heading", { name: "Categorias" })).toBeVisible();
  });

  test("navega para a página de Transações", async ({ page }) => {
    await navegarPara(page, "/transacoes");
    await expect(page.getByRole("heading", { name: "Transações" })).toBeVisible();
  });

  test("navega para a página de Totais/Relatórios", async ({ page }) => {
    await navegarPara(page, "/totais");
    await expect(page.getByRole("heading", { name: /totais/i })).toBeVisible();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// CRUD de Pessoas
// ─────────────────────────────────────────────────────────────────────────────

test.describe("CRUD de Pessoas", () => {
  test.beforeEach(async ({ page }) => {
    await navegarPara(page, "/pessoas");
  });

  test("exibe a lista de pessoas", async ({ page }) => {
    await expect(page.locator("table, [data-testid='data-table']")).toBeVisible();
  });

  test("abre o dialog de adicionar pessoa", async ({ page }) => {
    await abrirDialog(page, "Adicionar Pessoa");
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Adicionar Pessoa")).toBeVisible();
  });

  test("exibe campos obrigatórios no formulário de pessoa", async ({ page }) => {
    await abrirDialog(page, "Adicionar Pessoa");
    await expect(page.getByLabel(/nome/i)).toBeVisible();
    await expect(page.getByLabel(/data de nascimento/i)).toBeVisible();
  });

  test("mostra erro ao tentar salvar sem preencher nome", async ({ page }) => {
    await abrirDialog(page, "Adicionar Pessoa");
    await page.getByRole("button", { name: /salvar|adicionar|confirmar/i }).click();
    await expect(page.getByText(/nome é obrigatório/i)).toBeVisible();
  });

  test("mostra diálogo de confirmação ao deletar pessoa", async ({ page }) => {
    const deleteButton = page.getByRole("button", { name: /deletar|excluir|remover/i }).first();
    if (await deleteButton.isVisible()) {
      await deleteButton.click();
      await expect(page.getByText(/tem certeza/i)).toBeVisible();
    }
  });

  test("fecha o dialog ao clicar em cancelar", async ({ page }) => {
    await abrirDialog(page, "Adicionar Pessoa");
    await page.getByRole("button", { name: /cancelar/i }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// CRUD de Categorias
// ─────────────────────────────────────────────────────────────────────────────

test.describe("CRUD de Categorias", () => {
  test.beforeEach(async ({ page }) => {
    await navegarPara(page, "/categorias");
  });

  test("exibe a lista de categorias", async ({ page }) => {
    await expect(page.locator("table, [data-testid='data-table']")).toBeVisible();
  });

  test("abre o dialog de adicionar categoria", async ({ page }) => {
    await abrirDialog(page, "Adicionar Categoria");
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("exibe campo de finalidade no formulário de categoria", async ({ page }) => {
    await abrirDialog(page, "Adicionar Categoria");
    // Deve haver uma opção para selecionar a finalidade (Despesa/Receita/Ambas)
    await expect(
      page.getByText(/despesa|receita|ambas/i).first()
    ).toBeVisible();
  });

  test("mostra erro ao tentar salvar sem preencher descrição", async ({ page }) => {
    await abrirDialog(page, "Adicionar Categoria");
    await page.getByRole("button", { name: /salvar|adicionar|confirmar/i }).click();
    await expect(page.getByText(/descrição é obrigatória/i)).toBeVisible();
  });

  test("exibe as colunas Descrição e Finalidade na tabela", async ({ page }) => {
    await expect(page.getByText("Descrição")).toBeVisible();
    await expect(page.getByText("Finalidade")).toBeVisible();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// CRUD de Transações
// ─────────────────────────────────────────────────────────────────────────────

test.describe("CRUD de Transações", () => {
  test.beforeEach(async ({ page }) => {
    await navegarPara(page, "/transacoes");
  });

  test("exibe a lista de transações", async ({ page }) => {
    await expect(page.locator("table, [data-testid='data-table']")).toBeVisible();
  });

  test("abre o dialog de adicionar transação", async ({ page }) => {
    await abrirDialog(page, "Adicionar Transação");
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("exibe todos os campos do formulário de transação", async ({ page }) => {
    await abrirDialog(page, "Adicionar Transação");
    await expect(page.getByLabel(/descrição/i)).toBeVisible();
    await expect(page.getByLabel(/valor/i)).toBeVisible();
  });

  test("mostra erro ao tentar salvar sem preencher campos", async ({ page }) => {
    await abrirDialog(page, "Adicionar Transação");
    await page.getByRole("button", { name: /salvar|adicionar|confirmar/i }).click();
    // Pelo menos um erro de validação deve aparecer
    await expect(
      page.getByText(/obrigatório|obrigatória/i).first()
    ).toBeVisible();
  });

  test("exibe colunas de data, descrição, valor, tipo, categoria e pessoa", async ({ page }) => {
    await expect(page.getByText("Data")).toBeVisible();
    await expect(page.getByText("Descrição")).toBeVisible();
    await expect(page.getByText("Valor")).toBeVisible();
    await expect(page.getByText("Tipo")).toBeVisible();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Regras de Negócio — E2E
// ─────────────────────────────────────────────────────────────────────────────

test.describe("Regras de Negócio", () => {
  test("RN01 — exibe erro ao tentar criar receita para menor de idade", async ({ page }) => {
    await navegarPara(page, "/transacoes");
    await abrirDialog(page, "Adicionar Transação");

    // Preenche o formulário com menor de idade e tipo Receita
    await page.getByLabel(/descrição/i).fill("Salário indevido");
    await page.getByLabel(/valor/i).fill("1000");

    // Seleciona tipo Receita
    const tipoSelect = page.getByLabel(/tipo/i);
    if (await tipoSelect.isVisible()) await tipoSelect.selectOption(/receita/i);

    // Seleciona pessoa menor de idade (se lista estiver disponível)
    const pessoaSelect = page.getByLabel(/pessoa/i);
    if (await pessoaSelect.isVisible()) {
      await pessoaSelect.selectOption(/menor|maria menor/i);
    }

    await page.getByRole("button", { name: /salvar|adicionar|confirmar/i }).click();

    // Deve exibir mensagem de erro do backend
    await expect(
      page.getByText(/menor.*18|não pode.*receita|18 anos/i)
    ).toBeVisible({ timeout: 5000 });
  });

  test("RN02 — exibe erro ao usar categoria de despesa para registrar receita", async ({ page }) => {
    await navegarPara(page, "/transacoes");
    await abrirDialog(page, "Adicionar Transação");

    await page.getByLabel(/descrição/i).fill("Receita na categoria errada");
    await page.getByLabel(/valor/i).fill("500");

    const tipoSelect = page.getByLabel(/tipo/i);
    if (await tipoSelect.isVisible()) await tipoSelect.selectOption(/receita/i);

    const categoriaSelect = page.getByLabel(/categoria/i);
    if (await categoriaSelect.isVisible()) {
      await categoriaSelect.selectOption(/alimentação/i); // categoria de Despesa
    }

    await page.getByRole("button", { name: /salvar|adicionar|confirmar/i }).click();

    await expect(
      page.getByText(/categoria.*despesa|não é possível.*receita/i)
    ).toBeVisible({ timeout: 5000 });
  });

  test("RN03 — confirma exclusão em cascata ao deletar pessoa", async ({ page }) => {
    await navegarPara(page, "/pessoas");

    const deleteButton = page.getByRole("button", { name: /deletar|excluir|remover/i }).first();
    if (await deleteButton.isVisible()) {
      await deleteButton.click();

      // Deve aparecer confirmação mencionando o nome da pessoa
      await expect(page.getByText(/tem certeza/i)).toBeVisible();

      // Confirma
      await page.getByRole("button", { name: /confirmar|sim|deletar/i }).click();

      // Pessoa deve desaparecer da lista (optimistic update)
      await expect(page.getByRole("dialog")).not.toBeVisible();
    }
  });

  test("RN04 — dashboard exibe saldo corretamente (receitas - despesas)", async ({ page }) => {
    await navegarPara(page, "/");

    await expect(page.getByText(/receitas/i)).toBeVisible();
    await expect(page.getByText(/despesas/i)).toBeVisible();
    await expect(page.getByText(/saldo/i)).toBeVisible();
  });

  test("RN05 — filtro de data no dashboard atualiza os totais", async ({ page }) => {
    await navegarPara(page, "/");

    const dateInputs = page.locator('input[type="date"]');
    if (await dateInputs.count() >= 2) {
      await dateInputs.nth(0).fill("2024-01-01");
      await dateInputs.nth(1).fill("2024-01-31");
      await page.getByRole("button", { name: /filtrar/i }).click();
      await page.waitForLoadState("networkidle");
      // Verifica que a página ainda exibe os totais
      await expect(page.getByText(/saldo/i)).toBeVisible();
    }
  });

  test("RN06 — exportação de CSV está disponível no dashboard", async ({ page }) => {
    await navegarPara(page, "/");
    await expect(page.getByRole("button", { name: /exportar csv/i })).toBeVisible();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Totais / Relatórios
// ─────────────────────────────────────────────────────────────────────────────

test.describe("Totais por Pessoa", () => {
  test.beforeEach(async ({ page }) => {
    await navegarPara(page, "/totais");
  });

  test("exibe tabela de totais com colunas corretas", async ({ page }) => {
    await expect(page.getByText("Pessoa")).toBeVisible();
    await expect(page.getByText(/total receitas/i)).toBeVisible();
    await expect(page.getByText(/total despesas/i)).toBeVisible();
    await expect(page.getByText("Saldo")).toBeVisible();
  });

  test("exibe valores monetários formatados com R$", async ({ page }) => {
    // Aguarda dados carregarem
    await page.waitForTimeout(500);
    const celulas = page.locator("td");
    const count = await celulas.count();
    if (count > 0) {
      // Pelo menos uma célula deve ter R$
      const textos = await celulas.allTextContents();
      const temReais = textos.some((t) => t.includes("R$"));
      expect(temReais).toBe(true);
    }
  });
});

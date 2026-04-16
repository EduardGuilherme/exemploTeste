import "@testing-library/jest-dom";
import { afterAll, afterEach, beforeAll } from "vitest";
import { server } from "./mocks/server";

// Inicia o servidor MSW antes de todos os testes
beforeAll(() => server.listen({ onUnhandledRequest: "warn" }));

// Reseta handlers entre os testes para não vazar entre suítes
afterEach(() => server.resetHandlers());

// Para o servidor após todos os testes
afterAll(() => server.close());

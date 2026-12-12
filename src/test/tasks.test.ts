import { describe, expect, it } from "vitest";

import {
  addTask,
  countTasks,
  editTask,
  filterTasks,
  parseStoredTasks,
  removeTask,
  toggleTask,
  type Task,
} from "@/lib/tasks";

const base: Task[] = [
  { id: "a", text: "Comprar pão", done: false, createdAt: 1 },
  { id: "b", text: "Pagar conta", done: true, createdAt: 2 },
];

describe("tarefas", () => {
  it("adiciona uma tarefa pendente e ignora texto vazio", () => {
    const next = addTask(base, "  Ligar para o médico ", "c", 3);
    expect(next[0]).toEqual({ id: "c", text: "Ligar para o médico", done: false, createdAt: 3 });
    expect(addTask(base, "   ", "d", 4)).toBe(base);
  });

  it("conclui e reabre uma tarefa", () => {
    const done = toggleTask(base, "a");
    expect(done.find((t) => t.id === "a")?.done).toBe(true);
    expect(toggleTask(done, "a").find((t) => t.id === "a")?.done).toBe(false);
  });

  it("edita o texto e não aceita texto vazio", () => {
    expect(editTask(base, "a", " Comprar leite ").find((t) => t.id === "a")?.text).toBe(
      "Comprar leite",
    );
    expect(editTask(base, "a", "  ")).toBe(base);
  });

  it("exclui uma tarefa", () => {
    expect(removeTask(base, "a").map((t) => t.id)).toEqual(["b"]);
  });

  it("conta pendentes e concluídas", () => {
    expect(countTasks(base)).toEqual({ total: 2, done: 1, pending: 1 });
  });

  it("filtra por situação", () => {
    expect(filterTasks(base, "pendentes").map((t) => t.id)).toEqual(["a"]);
    expect(filterTasks(base, "concluidas").map((t) => t.id)).toEqual(["b"]);
    expect(filterTasks(base, "todas")).toHaveLength(2);
  });

  it("recupera tarefas salvas e descarta dados inválidos", () => {
    expect(parseStoredTasks(JSON.stringify(base))).toEqual(base);
    expect(parseStoredTasks("não é json")).toEqual([]);
    expect(parseStoredTasks(JSON.stringify([{ id: 1 }]))).toEqual([]);
    expect(parseStoredTasks(null)).toEqual([]);
  });
});

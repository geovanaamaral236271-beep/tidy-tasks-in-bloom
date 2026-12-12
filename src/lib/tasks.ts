export type Task = {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
};

export type TaskFilter = "todas" | "pendentes" | "concluidas";

export const STORAGE_KEY = "em-dia:tarefas";

export function addTask(tasks: Task[], text: string, id: string, now: number): Task[] {
  const clean = text.trim();
  if (!clean) return tasks;
  return [{ id, text: clean, done: false, createdAt: now }, ...tasks];
}

export function toggleTask(tasks: Task[], id: string): Task[] {
  return tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
}

export function editTask(tasks: Task[], id: string, text: string): Task[] {
  const clean = text.trim();
  if (!clean) return tasks;
  return tasks.map((task) => (task.id === id ? { ...task, text: clean } : task));
}

export function removeTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}

export function countTasks(tasks: Task[]) {
  const done = tasks.filter((task) => task.done).length;
  return { total: tasks.length, done, pending: tasks.length - done };
}

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  if (filter === "pendentes") return tasks.filter((task) => !task.done);
  if (filter === "concluidas") return tasks.filter((task) => task.done);
  return tasks;
}

export function parseStoredTasks(raw: string | null): Task[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter(
      (item): item is Task =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Task).id === "string" &&
        typeof (item as Task).text === "string" &&
        typeof (item as Task).done === "boolean" &&
        typeof (item as Task).createdAt === "number",
    );
  } catch {
    return [];
  }
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ListTodo, Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  STORAGE_KEY,
  addTask,
  countTasks,
  editTask,
  filterTasks,
  parseStoredTasks,
  removeTask,
  toggleTask,
  type Task,
  type TaskFilter,
} from "@/lib/tasks";
import { cn } from "@/lib/utils";

const title = "Em Dia — Gerenciador de tarefas";
const description =
  "Organize o seu dia: adicione, conclua, edite e exclua tarefas, e acompanhe o que falta fazer.";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ filtro: z.string().optional() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const filters: { value: TaskFilter; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "pendentes", label: "Pendentes" },
  { value: "concluidas", label: "Concluídas" },
];

const emptyMessages: Record<TaskFilter, string> = {
  todas: "Nenhuma tarefa ainda. Adicione a primeira acima.",
  pendentes: "Nada pendente. Tudo em dia!",
  concluidas: "Nenhuma tarefa concluída por enquanto.",
};

function Index() {
  const { filtro } = Route.useSearch();
  const filter: TaskFilter =
    filtro === "pendentes" || filtro === "concluidas" ? filtro : "todas";

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [newText, setNewText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setTasks(parseStoredTasks(window.localStorage.getItem(STORAGE_KEY)));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, loaded]);

  const counts = countTasks(tasks);
  const visible = filterTasks(tasks, filter);
  const progress = counts.total === 0 ? 0 : Math.round((counts.done / counts.total) * 100);

  function handleAdd(event: FormEvent) {
    event.preventDefault();
    if (!newText.trim()) return;
    setTasks((current) => addTask(current, newText, crypto.randomUUID(), Date.now()));
    setNewText("");
  }

  function startEdit(task: Task) {
    setEditingId(task.id);
    setDraft(task.text);
  }

  function saveEdit(event: FormEvent) {
    event.preventDefault();
    if (!editingId || !draft.trim()) return;
    setTasks((current) => editTask(current, editingId, draft));
    setEditingId(null);
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-2xl">
        <header>
          <p className="flex items-center gap-2 text-sm font-semibold tracking-widest text-primary uppercase">
            <ListTodo className="size-4" aria-hidden />
            Em Dia
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight font-semibold text-foreground sm:text-5xl">
            Minhas tarefas
          </h1>
          <p className="mt-2 text-muted-foreground">
            Anote o que precisa ser feito e risque conforme avança.
          </p>
        </header>

        <section aria-label="Indicadores" className="mt-8 grid grid-cols-2 gap-3 sm:gap-4">
          <div className="rounded-2xl border bg-pending p-4 text-pending-foreground sm:p-5">
            <p className="text-sm font-medium">Pendentes</p>
            <p data-testid="count-pending" className="mt-1 font-display text-4xl font-semibold sm:text-5xl">
              {loaded ? counts.pending : "–"}
            </p>
          </div>
          <div className="rounded-2xl border bg-done p-4 text-done-foreground sm:p-5">
            <p className="text-sm font-medium">Concluídas</p>
            <p data-testid="count-done" className="mt-1 font-display text-4xl font-semibold sm:text-5xl">
              {loaded ? counts.done : "–"}
            </p>
          </div>
          <div className="col-span-2">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Progresso</span>
              <span>{progress}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Progresso das tarefas"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </section>

        <form onSubmit={handleAdd} className="mt-8 flex gap-2">
          <Input
            value={newText}
            onChange={(event) => setNewText(event.target.value)}
            placeholder="O que precisa ser feito?"
            aria-label="Nova tarefa"
            maxLength={200}
            className="h-12 min-w-0 flex-1 bg-card text-base"
          />
          <Button type="submit" className="h-12 shrink-0 px-4 sm:px-5" disabled={!loaded}>
            <Plus className="size-4" aria-hidden />
            Adicionar
          </Button>
        </form>

        <nav aria-label="Filtrar tarefas" className="mt-8 flex gap-1 rounded-full bg-muted p-1">
          {filters.map((item) => (
            <Link
              key={item.value}
              to="/"
              search={item.value === "todas" ? {} : { filtro: item.value }}
              replace
              aria-current={filter === item.value ? "page" : undefined}
              className={cn(
                "flex-1 rounded-full px-3 py-2 text-center text-sm font-medium transition-colors",
                filter === item.value
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {loaded && visible.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed px-4 py-10 text-center text-muted-foreground">
            {emptyMessages[filter]}
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {visible.map((task) => (
              <li key={task.id} className="rounded-2xl border bg-card px-3 py-3 sm:px-4">
                {editingId === task.id ? (
                  <form
                    onSubmit={saveEdit}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2"
                  >
                    <Input
                      autoFocus
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") setEditingId(null);
                      }}
                      aria-label="Editar tarefa"
                      maxLength={200}
                      className="min-w-0 text-base"
                    />
                    <div className="flex shrink-0 gap-1">
                      <Button type="submit" size="icon" aria-label="Salvar">
                        <Check className="size-4" aria-hidden />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Cancelar"
                        onClick={() => setEditingId(null)}
                      >
                        <X className="size-4" aria-hidden />
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                    <Checkbox
                      checked={task.done}
                      onCheckedChange={() => setTasks((current) => toggleTask(current, task.id))}
                      aria-label={`Concluir: ${task.text}`}
                      className="size-5 shrink-0 rounded-full"
                    />
                    <span
                      className={cn(
                        "min-w-0 break-words text-base",
                        task.done ? "text-muted-foreground line-through" : "text-foreground",
                      )}
                    >
                      {task.text}
                    </span>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Editar: ${task.text}`}
                        onClick={() => startEdit(task)}
                      >
                        <Pencil className="size-4" aria-hidden />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Excluir: ${task.text}`}
                        className="text-destructive hover:text-destructive"
                        onClick={() => setTasks((current) => removeTask(current, task.id))}
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Suas tarefas ficam salvas apenas neste navegador.
        </p>
      </div>
    </main>
  );
}

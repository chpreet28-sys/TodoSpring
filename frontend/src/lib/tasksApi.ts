import type { TodoTask, todoFormValues } from "../Schema";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const message =
      typeof body === "object" &&
      body !== null &&
      "message" in body &&
      typeof body.message === "string"
        ? body.message
        : `Request failed (${response.status})`;
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function getTasks(): Promise<TodoTask[]> {
  return request<TodoTask[]>("/tasks");
}

export function createTask(task: todoFormValues): Promise<TodoTask> {
  return request<TodoTask>("/tasks", {
    method: "POST",
    body: JSON.stringify(task),
  });
}

export function updateTask(
  id: string,
  task: todoFormValues,
): Promise<TodoTask> {
  return request<TodoTask>(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(task),
  });
}

export function setTaskCompleted(
  id: string,
  completed: boolean,
): Promise<TodoTask> {
  return request<TodoTask>(`/tasks/${id}/completion`, {
    method: "PATCH",
    body: JSON.stringify({ completed }),
  });
}

export function deleteTask(id: string): Promise<void> {
  return request<void>(`/tasks/${id}`, { method: "DELETE" });
}

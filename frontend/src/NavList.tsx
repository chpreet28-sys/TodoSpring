import { useState } from "react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import type { TodoTask } from "./Schema";

type NavListProps = {
  displayedTasks: TodoTask[];
  onDelete: (task: TodoTask) => void;
  onComplete: (task: TodoTask) => void;
  onUpdate: (id: string, title: string) => void;
};

export const NavList = ({
  displayedTasks,
  onDelete,
  onComplete,
  onUpdate,
}: NavListProps) => {
  const [editId, setEditId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  return (
    <div className="mx-auto mt-6 w-full max-w-2xl space-y-3 px-4">
      {displayedTasks.length === 0 && (
        <p className="text-muted-foreground">No tasks found.</p>
      )}
      {displayedTasks.map((t) => (
        <div
          key={t.id}
          className="rounded-lg border border-gray-200 bg-white px-5 py-4 shadow-sm transition hover:shadow-md"
        >
          {editId === t.id ? (
            <div className="flex gap-3">
              <Input
                value={editText}
                maxLength={20}
                aria-label="Edit task title"
                onChange={(event) => setEditText(event.target.value)}
              />
              <Button
                disabled={!editText.trim()}
                onClick={() => {
                  onUpdate(t.id, editText.trim());
                  setEditId(null);
                }}
              >
                Save
              </Button>
              <Button variant="outline" onClick={() => setEditId(null)}>
                Cancel
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`text-sm font-medium text-gray-800 ${t.completed ? "line-through opacity-60" : ""}`}
                >
                  {t.title}
                </span>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                  Task #{t.id}
                </span>
              </div>
              <div className="mt-2 text-sm text-muted-foreground">
                <p>Priority: {t.priority}</p>
                <p>Due Date: {t.dueDate || "Not set"}</p>
                <p>Tags: {t.tags.join(", ") || "None"}</p>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Input
                  type="checkbox"
                  checked={t.completed}
                  aria-label={
                    t.completed
                      ? "Mark task as incomplete"
                      : "Mark task as complete"
                  }
                  onChange={() => onComplete(t)}
                  className="h-4 w-4"
                />
                <label>
                  {t.completed ? "Mark As Incomplete" : "Mark As Complete"}
                </label>
                {!t.completed && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditText(t.title);
                      setEditId(t.id);
                    }}
                  >
                    Edit
                  </Button>
                )}
                <Button variant="destructive" onClick={() => onDelete(t)}>
                  Delete
                </Button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
};

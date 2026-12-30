
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { todoSchema, type todoFormValues } from "./Schema";
import { Input } from "./components/ui/input";
import { Calendar } from "./components/ui/calendar";
import { Button } from "./components/ui/button";
import { Field, FieldLabel, FieldSet } from "./components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";
import { useEffect, useState } from "react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import type { TodoTask } from "./Schema";
import { NavList } from "./NavList";
import { Navbar } from "./Navbar";
import { TodoStore } from "./store/TodoStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createTask,
  deleteTask,
  getTasks,
  setTaskCompleted,
  updateTask,
} from "./lib/tasksApi";

export const Form = () => {
  const form = useForm<todoFormValues>({
    resolver: zodResolver(todoSchema),

    defaultValues: {
      title: "",
      dueDate: "",
      priority: "medium",
      tags: [],
    },
  });

  const [tagsInput, setTagsInput] = useState("");

  const queryClient = useQueryClient();
  const tasksQuery = useQuery({
    queryKey: ["tasks"],
    queryFn: getTasks,
  });

  const addTaskMutation = useMutation({
    mutationFn: createTask,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["tasks"] });
      form.reset();
      setTagsInput("");
    },
  });
  const updateTaskMutation = useMutation({
    mutationFn: ({ id, task }: { id: string; task: todoFormValues }) =>
      updateTask(id, task),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });
  const deleteTaskMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });
  const completionMutation = useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      setTaskCompleted(id, completed),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const [activeTab, setActiveTab] = useState<string>("all");

  const tasks: TodoTask[] = tasksQuery.data ?? [];
  const pendingTasks = tasks.filter((task) => !task.completed);
  const completedTasks = tasks.filter((task) => task.completed);

  function onUpdate(id: string, title: string) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    updateTaskMutation.mutate({
      id,
      task: {
        title,
        priority: task.priority,
        dueDate: task.dueDate,
        tags: task.tags,
      },
    });
  }

  function onDelete(task: TodoTask) {
    deleteTaskMutation.mutate(task.id);
  }

  function onComplete(task: TodoTask) {
    completionMutation.mutate({ id: task.id, completed: !task.completed });
  }

  const onSubmit = (data: todoFormValues) => addTaskMutation.mutate(data);

  const items = [
    { label: "Low", value: "low" },
    { label: "Medium", value: "medium" },
    { label: "High", value: "high" },
  ];

  // Search
  const searchQuery = TodoStore((state) => state.searchQuery);
  const setSearchQuery = TodoStore((state) => state.setSearchQuery);

  const [debouncedQuery, setDebouncedQuery] = useState<string>("");

  // Priority filter
  const priorityFilter = TodoStore((state) => state.priorityFilter);
  const setPriorityFilter = TodoStore((state) => state.setPriorityFilter);

  // Sorting
  const sortBy = TodoStore((state) => state.sortBy);
  const setSortBy = TodoStore((state) => state.setSortBy);

  // Debouncing search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Select tasks according to active tab
  const displayedTasks: TodoTask[] =
    activeTab === "all"
      ? tasks
      : activeTab === "completed"
        ? completedTasks
        : pendingTasks;

  // Search + Priority filtering
  const filteredTasks = displayedTasks.filter((t) => {
    const matchesSearch = t.title
      .toLowerCase()
      .includes(debouncedQuery.toLowerCase());

    const matchesPriority =
      priorityFilter === "all" || t.priority === priorityFilter;

    return matchesSearch && matchesPriority;
  });

  // Sorting
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "title-asc") {
      return a.title.localeCompare(b.title);
    }

    if (sortBy === "title-desc") {
      return b.title.localeCompare(a.title);
    }

    if (sortBy === "priority") {
      const order = {
        high: 3,
        medium: 2,
        low: 1,
      };

      return order[b.priority] - order[a.priority];
    }

    if (sortBy === "dueDate") {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }

    return 0;
  });

  return (
    <>
      <Card className="w-full p-15 max-w-xl gap-6 bg-gradient-to-br from-card via-card to-muted/60 shadow-xl ring-border/60 [--card-spacing:--spacing(6)]">
        <CardHeader className="gap-1.5 border-b pb-5">
          <CardTitle className="text-2xl font-semibold tracking-tight">
            Task Manager
          </CardTitle>

          <CardDescription>
            Fill in the details to add a new task.
          </CardDescription>
        </CardHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldSet className="gap-5">
            <Field>
              <FieldLabel htmlFor="todotitle">Todo Title</FieldLabel>

              <Input
                id="todotitle"
                type="text"
                placeholder="Add Todo"
                {...form.register("title")}
              />

              {form.formState.errors.title && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.title.message}
                </p>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="choosepriority">
                Choose Priority
              </FieldLabel>

              <Controller
                name="priority"
                control={form.control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    items={items}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose priority" />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectGroup>
                        {items.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />

              {form.formState.errors.priority && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.priority.message}
                </p>
              )}
            </Field>

            <Field>
              <FieldLabel>Due Date</FieldLabel>

              <Controller
                name="dueDate"
                control={form.control}
                render={({ field }) => (
                  <Popover>
                    <PopoverTrigger
                      render={
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full justify-start text-left font-normal"
                        />
                      }
                    >
                      <CalendarIcon />

                      {field.value
                        ? format(new Date(field.value + "T00:00:00"), "PPP")
                        : "Pick a date"}
                    </PopoverTrigger>

                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={
                          field.value
                            ? new Date(field.value + "T00:00:00")
                            : undefined
                        }
                        onSelect={(selectedDate) =>
                          field.onChange(
                            selectedDate
                              ? format(selectedDate, "yyyy-MM-dd")
                              : "",
                          )
                        }
                      />
                    </PopoverContent>
                  </Popover>
                )}
              />

              {form.formState.errors.dueDate && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.dueDate.message}
                </p>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="addtags">Add Tags</FieldLabel>

              <Input
                id="addtags"
                type="text"
                placeholder="Add comma separated tags"
                value={tagsInput}
                onChange={(e) => {
                  const value = e.target.value;
                  setTagsInput(value);

                  form.setValue(
                    "tags",
                    value
                      .split(",")
                      .map((tag) => tag.trim())
                      .filter(Boolean),
                    { shouldValidate: true, shouldDirty: true },
                  );
                }}
              />
            </Field>
          </FieldSet>

          <Button type="submit">Add Task</Button>
        </form>
      </Card>

      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {(tasksQuery.isError ||
        addTaskMutation.isError ||
        updateTaskMutation.isError ||
        deleteTaskMutation.isError ||
        completionMutation.isError) && (
        <p role="alert" className="text-sm text-red-500">
          {tasksQuery.error?.message ??
            addTaskMutation.error?.message ??
            updateTaskMutation.error?.message ??
            deleteTaskMutation.error?.message ??
            completionMutation.error?.message}
        </p>
      )}
      {tasksQuery.isLoading && <p>Loading tasks...</p>}

      <div className="flex items-center gap-3">
        <Input
          placeholder="search tasks"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-xl"
        />

        <Select
          value={priorityFilter}
          onValueChange={(value) => {
            if (value !== null) {
              setPriorityFilter(value);
            }
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Filter by priority" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={sortBy}
          onValueChange={(value) => {
            if (value !== null) {
              setSortBy(value);
            }
          }}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="none">Default</SelectItem>
            <SelectItem value="title-asc">Title A-Z</SelectItem>
            <SelectItem value="title-desc">Title Z-A</SelectItem>
            <SelectItem value="priority">Priority</SelectItem>
            <SelectItem value="dueDate">Due Date</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <NavList
        displayedTasks={sortedTasks}
        onDelete={onDelete}
        onComplete={onComplete}
        onUpdate={onUpdate}
      />

    </>
  );
};

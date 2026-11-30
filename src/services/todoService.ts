import {
  Todo,
  CreateTodoInput,
  UpdateTodoInput,
  PaginationQuery,
  TodosResult,
  TodoFilter,
  PriorityCount,
} from "../types/todo.types.js";
import { TodoModel } from "../models/todoModel.js";

export async function getTodos(query: PaginationQuery): Promise<TodosResult> {
  const filter: TodoFilter = {};

  if (
    (query.completed !== undefined && query.completed === "true") ||
    query.completed === "false"
  ) {
    filter.completed = query.completed === "true";
  }
  if (
    query.priority === "low" ||
    query.priority === "medium" ||
    query.priority === "high"
  ) {
    filter.priority = query.priority;
  }
  if (typeof query.search === "string" && query.search?.trim() !== "") {
    filter.text = {
      $regex: query.search.toLocaleLowerCase().trim(),
      $options: "i",
    };
  }

  const allowedSorts = ["createdAt", "text"];
  let sort = {};
  if (query.sort !== undefined && allowedSorts.includes(query.sort)) {
    const direction = query.order === "desc" ? -1 : 1;
    sort = {
      [query.sort]: direction,
    };
  }
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const skip = (page - 1) * limit;
  const filteredTodos = await TodoModel.find(filter)
    .skip(skip)
    .limit(limit)
    .sort(sort)
    .collation({ locale: "en", strength: 2 });
  const total = await TodoModel.countDocuments(filter);

  return {
    todos: filteredTodos,
    meta: { page, limit, total },
  };
}

export async function getTodoById(id: string): Promise<Todo | null> {
  return TodoModel.findById(id);
}

export async function createTodo(input: CreateTodoInput): Promise<Todo> {
  const todo: Todo = await TodoModel.create({
    text: input.text.trim(),
    priority: input.priority,
  });
  return todo;
}

export async function updateTodo(
  id: string,
  input: UpdateTodoInput,
): Promise<Todo | null> {
  const update: Partial<UpdateTodoInput> = {};
  if (input.text !== undefined) {
    update.text = input.text.trim();
  }
  if (input.completed !== undefined) {
    update.completed = input.completed;
  }
  if (input.priority !== undefined) {
    update.priority = input.priority;
  }
  return await TodoModel.findByIdAndUpdate(id, update, {
    returnDocument: "after",
    runValidators: true,
  });
}

export async function deleteTodo(id: string): Promise<Todo | null> {
  return TodoModel.findByIdAndDelete(id);
}

export async function getStats(): Promise<{
  total: number;
  completed: number;
  pending: number;
  byPriority: Record<Todo["priority"], number>;
}> {
  const completed = await TodoModel.countDocuments({ completed: true });
  const total = await TodoModel.countDocuments();
  const pending = total - completed;
  const groupByPriority = await TodoModel.aggregate<PriorityCount>([
    {
      $group: {
        _id: "$priority",
        count: { $sum: 1 },
      },
    },
  ]);
  const initialCounts: Record<Todo["priority"], number> = {
    high: 0,
    medium: 0,
    low: 0,
  };
  const byPriority = groupByPriority.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, initialCounts);
  return {
    total,
    completed,
    pending,
    byPriority,
  };
}

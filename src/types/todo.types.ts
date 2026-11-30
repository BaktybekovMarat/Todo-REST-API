interface Todo {
  text: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  createdAt: Date;
  updatedAt?: Date;
}
type TodoFilter = {
  text?: object;
  completed?: boolean;
  priority?: "low" | "medium" | "high";
};
type TodosResult = {
  todos: Todo[];
  meta: { total: number; page: number; limit: number };
};
type PriorityCount = {
  _id: Todo["priority"];
  count: number;
};

interface CreateTodoInput {
  text: string;
  completed?: boolean;
  priority?: "low" | "medium" | "high";
}

interface UpdateTodoInput {
  text?: string;
  completed?: boolean;
  priority?: "low" | "medium" | "high";
}

type ApiResponse<T> =
  | {
      success: true;
      data: T;
      meta?: {
        page?: number;
        limit?: number;
        total?: number;
      };
    }
  | {
      success: false;
      error: string;
      message?: string;
      meta?: {
        page?: number;
        limit?: number;
        total?: number;
      };
    };

interface PaginationQuery {
  page?: string;
  limit?: string;
  completed?: string;
  priority?: string;
  search?: string;
  sort?: string;
  order?: string;
}
interface HttpError extends Error {
  statusCode: number;
}
interface ValidationDetail {
  field: string;
  message: string;
  value: unknown;
}
interface ValidationLocals {
  details?: ValidationDetail[];
}
export type {
  Todo,
  CreateTodoInput,
  UpdateTodoInput,
  ApiResponse,
  PaginationQuery,
  HttpError,
  ValidationDetail,
  TodosResult,
  TodoFilter,
  PriorityCount,
  ValidationLocals,
};

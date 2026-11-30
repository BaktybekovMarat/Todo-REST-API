import { Request, Response, NextFunction } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import * as todos from "../services/todoService.js";
import {
  Todo,
  ApiResponse,
  CreateTodoInput,
  PaginationQuery,
  UpdateTodoInput,
} from "@/types/todo.types.js";

export async function getTodos(
  req: Request<ParamsDictionary, unknown, unknown, PaginationQuery>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = req.query;
    const queryResult = await todos.getTodos(query);

    const response: ApiResponse<Todo[]> = {
      success: true,
      data: queryResult.todos,
      meta: queryResult.meta,
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
}

export async function getTodoById(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = req.params.id;
    const todo = await todos.getTodoById(id);
    if (!todo) {
      res
        .status(404)
        .json({ success: false, error: `Todo with id '${id}' not found` });
      return;
    }
    res.json({ success: true, data: todo });
  } catch (error) {
    next(error);
  }
}
export async function createTodo(
  req: Request<ParamsDictionary, unknown, CreateTodoInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = req.body;
    const newTodo = await todos.createTodo(input);
    const createdTodo: ApiResponse<Todo> = { success: true, data: newTodo };
    res.status(201).json(createdTodo);
  } catch (error) {
    next(error);
  }
}
export async function updateTodo(
  req: Request<{ id: string }, unknown, UpdateTodoInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = req.params.id;
    const input = req.body;
    const updated = await todos.updateTodo(id, input);
    if (!updated) {
      res
        .status(404)
        .json({ success: false, error: `Todo with id ${id} not found` });
      return;
    }
    const updatedTodo: ApiResponse<Todo> = {
      success: true,
      data: updated,
    };
    res.json(updatedTodo);
  } catch (error) {
    next(error);
  }
}
export async function patchTodo(
  req: Request<{ id: string }, unknown, UpdateTodoInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = req.params.id;
    const input = req.body;

    const hasFields = ["text", "completed", "priority"].some(
      (key) => key in input,
    );
    if (!hasFields) {
      res.status(400).json({
        success: false,
        error:
          "At least one field (text, completed, priority) must be provided",
      });
      return;
    }
    const updated = await todos.updateTodo(id, input);
    if (!updated) {
      res
        .status(404)
        .json({ success: false, error: `Todo with id ${id} not found` });
      return;
    }
    const updatedTodo: ApiResponse<Todo> = {
      success: true,
      data: updated,
    };
    res.json(updatedTodo);
  } catch (error) {
    next(error);
  }
}

export async function deleteTodo(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = req.params.id;
    const deleted = await todos.deleteTodo(id);
    if (!deleted) {
      res
        .status(404)
        .json({ success: false, error: `Todo with id ${id} not found` });
      return;
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
export async function getTodoStats(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const todoStats = await todos.getStats();
    res.json({ success: true, data: todoStats });
  } catch (error) {
    next(error);
  }
}

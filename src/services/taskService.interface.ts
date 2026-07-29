import { Task, CreateTaskInput, UpdateTaskInput } from '../models/task.ts';

export interface ITaskService {
  createTask(input: CreateTaskInput): Promise<Task>;
  getAllTasks(): Promise<Task[]>;
  getTaskById(id: number): Promise<Task>;
  updateTask(id: number, input: UpdateTaskInput): Promise<Task>;
  deleteTask(id: number): Promise<void>;
}

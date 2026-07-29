import { Task, CreateTaskInput, UpdateTaskInput } from '../models/task.ts';

export interface ITaskRepository {
  create(input: CreateTaskInput): Promise<Task>;
  findAll(): Promise<Task[]>;
  findById(id: number): Promise<Task | null>;
  update(id: number, input: UpdateTaskInput): Promise<Task | null>;
  delete(id: number): Promise<boolean>;
}

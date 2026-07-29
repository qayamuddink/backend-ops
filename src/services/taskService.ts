import { Task, CreateTaskInput, UpdateTaskInput } from '../models/task.ts';
import { ITaskRepository } from '../repositories/taskRepository.interface.ts';
import { ITaskService } from './taskService.interface.ts';
import { BadRequestError, NotFoundError } from '../errors/AppError.ts';

export class TaskService implements ITaskService {
  // Constructor Dependency Injection. Decoupled from PostgreSQL details.
  constructor(private taskRepository: ITaskRepository) {}

  async createTask(input: CreateTaskInput): Promise<Task> {
    // Business Validation: Title must be present and non-empty
    if (!input.title || input.title.trim().length === 0) {
      throw new BadRequestError('Task title is required and cannot be empty');
    }

    return this.taskRepository.create({
      title: input.title.trim(),
      description: input.description?.trim(),
    });
  }

  async getAllTasks(): Promise<Task[]> {
    return this.taskRepository.findAll();
  }

  async getTaskById(id: number): Promise<Task> {
    this.validateId(id);
    const task = await this.taskRepository.findById(id);

    if (!task) {
      throw new NotFoundError(`Task with ID ${id} not found`);
    }

    return task;
  }

  async updateTask(id: number, input: UpdateTaskInput): Promise<Task> {
    this.validateId(id);

    // Business Validation: If title is provided, it cannot be empty
    if (input.title !== undefined && input.title.trim().length === 0) {
      throw new BadRequestError('Task title cannot be empty');
    }

    const updatedTask = await this.taskRepository.update(id, {
      title: input.title?.trim(),
      description: input.description?.trim(),
      completed: input.completed,
    });

    if (!updatedTask) {
      throw new NotFoundError(`Task with ID ${id} not found`);
    }

    return updatedTask;
  }

  async deleteTask(id: number): Promise<void> {
    this.validateId(id);
    const deleted = await this.taskRepository.delete(id);

    if (!deleted) {
      throw new NotFoundError(`Task with ID ${id} not found`);
    }
  }

  /**
   * Helper utility to validate that route parameter IDs are valid numbers.
   */
  private validateId(id: number): void {
    if (isNaN(id) || id <= 0) {
      throw new BadRequestError('Invalid task ID. ID must be a positive integer');
    }
  }
}

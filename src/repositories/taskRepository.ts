import { PrismaClient } from '@prisma/client';
import { prisma } from '../config/database.ts';
import { Task, CreateTaskInput, UpdateTaskInput } from '../models/task.ts';
import { ITaskRepository } from './taskRepository.interface.ts';

export class TaskRepository implements ITaskRepository {
  // Inject the PrismaClient, defaulting to the shared instance
  constructor(private db: PrismaClient = prisma) {}

  async create(input: CreateTaskInput): Promise<Task> {
    return this.db.task.create({
      data: {
        title: input.title,
        description: input.description || null,
      },
    });
  }

  async findAll(): Promise<Task[]> {
    return this.db.task.findMany({
      orderBy: {
        id: 'asc',
      },
    });
  }

  async findById(id: number): Promise<Task | null> {
    return this.db.task.findUnique({
      where: { id },
    });
  }

  async update(id: number, input: UpdateTaskInput): Promise<Task | null> {
    try {
      return await this.db.task.update({
        where: { id },
        data: {
          title: input.title,
          description: input.description,
          completed: input.completed,
        },
      });
    } catch (error: any) {
      // Prisma error code for Record to update not found
      if (error.code === 'P2025') {
        return null;
      }
      throw error;
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      await this.db.task.delete({
        where: { id },
      });
      return true;
    } catch (error: any) {
      // Prisma error code for Record to delete not found
      if (error.code === 'P2025') {
        return false;
      }
      throw error;
    }
  }
}

import { Pool } from 'pg';
import { pool } from '../config/database.ts';
import { Task, CreateTaskInput, UpdateTaskInput } from '../models/task.ts';
import { ITaskRepository } from './taskRepository.interface.ts';

export class TaskRepository implements ITaskRepository {
  // We use constructor injection to pass in the database connection pool.
  // This allows us to easily override it with a test instance if necessary.
  constructor(private db: Pool = pool) {}

  async create(input: CreateTaskInput): Promise<Task> {
    const query = `
      INSERT INTO tasks (title, description)
      VALUES ($1, $2)
      RETURNING id, title, description, completed, created_at AS "createdAt", updated_at AS "updatedAt"
    `;
    const values = [input.title, input.description || null];
    const { rows } = await this.db.query(query, values);
    return rows[0];
  }

  async findAll(): Promise<Task[]> {
    const query = `
      SELECT id, title, description, completed, created_at AS "createdAt", updated_at AS "updatedAt"
      FROM tasks
      ORDER BY id ASC
    `;
    const { rows } = await this.db.query(query);
    return rows;
  }

  async findById(id: number): Promise<Task | null> {
    const query = `
      SELECT id, title, description, completed, created_at AS "createdAt", updated_at AS "updatedAt"
      FROM tasks
      WHERE id = $1
    `;
    const { rows } = await this.db.query(query, [id]);
    return rows[0] || null;
  }

  async update(id: number, input: UpdateTaskInput): Promise<Task | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    // Dynamically build the SQL statement to only update provided fields
    if (input.title !== undefined) {
      fields.push(`title = $${index++}`);
      values.push(input.title);
    }
    if (input.description !== undefined) {
      fields.push(`description = $${index++}`);
      values.push(input.description || null);
    }
    if (input.completed !== undefined) {
      fields.push(`completed = $${index++}`);
      values.push(input.completed);
    }

    // If no fields are provided for update, return the existing task directly
    if (fields.length === 0) {
      return this.findById(id);
    }

    // Always update the updated_at timestamp in a modified record
    fields.push(`updated_at = NOW()`);

    // The last parameter is the WHERE id condition
    values.push(id);
    const query = `
      UPDATE tasks
      SET ${fields.join(', ')}
      WHERE id = $${index}
      RETURNING id, title, description, completed, created_at AS "createdAt", updated_at AS "updatedAt"
    `;

    const { rows } = await this.db.query(query, values);
    return rows[0] || null;
  }

  async delete(id: number): Promise<boolean> {
    const query = 'DELETE FROM tasks WHERE id = $1';
    const result = await this.db.query(query, [id]);
    // rowCount is the number of rows affected. If it's greater than 0, deletion succeeded.
    return (result.rowCount ?? 0) > 0;
  }
}

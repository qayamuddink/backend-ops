import { Router, Request, Response, NextFunction } from 'express';
import { ITaskService } from '../services/taskService.interface.ts';

export class TaskHandler {
  constructor(private taskService: ITaskService) {}

  /**
   * Generates and returns an Express Router with configured task routes.
   */
  public getRouter(): Router {
    const router = Router();

    // Bind 'this' explicitly to ensure the methods have access to this.taskService when invoked by Express
    router.post('/', this.create.bind(this));
    router.get('/', this.getAll.bind(this));
    router.get('/:id', this.getById.bind(this));
    router.put('/:id', this.update.bind(this));
    router.delete('/:id', this.delete.bind(this));

    return router;
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const task = await this.taskService.createTask(req.body);
      return res.status(201).json({
        status: 'success',
        data: { task },
      });
    } catch (error) {
      next(error); // Forward to global error handler
    }
  }

  async getAll(_req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const tasks = await this.taskService.getAllTasks();
      return res.status(200).json({
        status: 'success',
        results: tasks.length,
        data: { tasks },
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const id = parseInt(req.params.id, 10);
      const task = await this.taskService.getTaskById(id);
      return res.status(200).json({
        status: 'success',
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const id = parseInt(req.params.id, 10);
      const task = await this.taskService.updateTask(id, req.body);
      return res.status(200).json({
        status: 'success',
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<any> {
    try {
      const id = parseInt(req.params.id, 10);
      await this.taskService.deleteTask(id);
      // Return 204 No Content for a successful deletion
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

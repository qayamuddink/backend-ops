import { expect, test, describe, beforeAll, afterAll } from "bun:test";
import { TaskRepository } from "../src/repositories/taskRepository.ts";
import { prisma } from "../src/config/database.ts";

describe("TaskRepository CRUD Operations", () => {
  const repository = new TaskRepository();

  beforeAll(async () => {
    // Clear out any existing tasks for a clean test run
    await prisma.task.deleteMany();
  });

  afterAll(async () => {
    // Disconnect Prisma client
    await prisma.$disconnect();
  });

  test("should create and find a task", async () => {
    const created = await repository.create({
      title: "Test Task",
      description: "This is a test task description",
    });

    expect(created.id).toBeDefined();
    expect(created.title).toBe("Test Task");
    expect(created.description).toBe("This is a test task description");
    expect(created.completed).toBe(false);

    const found = await repository.findById(created.id);
    expect(found).not.toBeNull();
    expect(found!.id).toBe(created.id);
    expect(found!.title).toBe("Test Task");
  });

  test("should update a task", async () => {
    const created = await repository.create({
      title: "Task to update",
    });

    const updated = await repository.update(created.id, {
      title: "Updated Task Title",
      completed: true,
    });

    expect(updated).not.toBeNull();
    expect(updated!.id).toBe(created.id);
    expect(updated!.title).toBe("Updated Task Title");
    expect(updated!.completed).toBe(true);
  });

  test("should find all tasks", async () => {
    const allTasks = await repository.findAll();
    expect(allTasks.length).toBeGreaterThan(0);
  });

  test("should delete a task", async () => {
    const created = await repository.create({
      title: "Task to delete",
    });

    const deleted = await repository.delete(created.id);
    expect(deleted).toBe(true);

    const found = await repository.findById(created.id);
    expect(found).toBeNull();
  });
});

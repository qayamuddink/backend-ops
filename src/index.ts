import express from 'express';
import { requestLogger } from './middleware/logger.ts';
import { errorHandler } from './middleware/errorHandler.ts';
import { checkDatabaseHealth, pool } from './config/database.ts';
import { TaskRepository } from './repositories/taskRepository.ts';
import { TaskService } from './services/taskService.ts';
import { TaskHandler } from './handlers/taskHandler.ts';

const app = express();
const port = process.env.PORT || 3000;

// 1. Global Middlewares
app.use(express.json());
app.use(requestLogger);

// 2. Dependency Injection Setup
const taskRepository = new TaskRepository();
const taskService = new TaskService(taskRepository);
const taskHandler = new TaskHandler(taskService);

// 3. API Routes
app.use('/api/tasks', taskHandler.getRouter());

// 4. Health Check Endpoint
// Crucial for Kubernetes Liveness and Readiness Probes.
app.get('/health', async (_req, res) => {
  const isDbHealthy = await checkDatabaseHealth();
  
  if (isDbHealthy) {
    return res.status(200).json({
      status: 'success',
      message: 'Application and Database are healthy',
      timestamp: new Date().toISOString(),
    });
  } else {
    return res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
      timestamp: new Date().toISOString(),
    });
  }
});

// 5. Handle Unhandled Routes
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'fail',
    message: `Can't find ${req.originalUrl} on this server.`,
  });
});

// 6. Global Error Middleware (Must be the last middleware registered)
app.use(errorHandler);

// 7. Start Server
const server = app.listen(port, () => {
  console.log(
    `[${new Date().toISOString()}] Server is running in ${
      process.env.NODE_ENV || 'development'
    } mode on port ${port}`
  );
});

// 8. Graceful Shutdown Configuration
// When K8s shuts down a Pod, it sends SIGTERM. We catch it to terminate requests cleanly.
function shutdown(signal: string) {
  console.log(`[${new Date().toISOString()}] Received ${signal}. Starting graceful shutdown...`);

  // Step A: Stop accepting new connection requests
  server.close(async () => {
    console.log(`[${new Date().toISOString()}] Express server closed. No longer accepting requests.`);

    try {
      // Step B: Gracefully end the PG connection pool
      await pool.end();
      console.log(`[${new Date().toISOString()}] Database connection pool closed.`);
      process.exit(0);
    } catch (err) {
      console.error(`[${new Date().toISOString()}] Error during database pool shutdown:`, err);
      process.exit(1);
    }
  });

  // Safety Timeout: Force exit after 10 seconds if any connection holds open
  setTimeout(() => {
    console.error(`[${new Date().toISOString()}] Shutdown timed out. Forcing termination.`);
    process.exit(1);
  }, 10000);
}

// Listen to termination signals
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

import { Queue } from "bullmq";
import Redis from "ioredis";

let connection: Redis | null = null;
let taskQueue: Queue | null = null;

if (process.env.REDIS_URL) {
  try {
    connection = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: null,
      showFriendlyErrorStack: true,
      lazyConnect: true,
    });

    connection.on("error", (err) => {
      console.warn("[Queue] Redis connection error, will use local in-process fallback: ", err.message);
    });

    taskQueue = new Queue("tasks", {
      connection: connection as any,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 1000,
        },
      },
    });
  } catch (err) {
    console.error("[Queue] Failed to initialize task queue:", err);
  }
}

export { taskQueue };

export const enqueueTask = async (taskId: string, payload: any) => {
  if (taskQueue && connection) {
    try {
      if (connection.status === "ready" || connection.status === "connecting") {
        await taskQueue.add("process-task", { taskId, ...payload });
        console.log(`[Queue] Task ${taskId} successfully enqueued to BullMQ.`);
        return;
      }
    } catch (err) {
      console.warn(`[Queue] BullMQ enqueue failed for task ${taskId}. Falling back to direct run. Error:`, err);
    }
  }

  // Fallback to internal API route run
  console.log(`[Queue] Running task ${taskId} directly in-process (Redis bypass).`);
  
  // Make fire-and-forget call
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const url = `${baseUrl}/api/tasks/${taskId}/run`;
  
  fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload || {}),
  }).catch((fetchErr) => {
    console.error(`[Queue] Failed to invoke local run endpoint for task ${taskId}:`, fetchErr);
  });
};


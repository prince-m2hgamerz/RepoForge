import { Queue } from "bullmq";
import Redis from "ioredis";

const connection = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null,
});

export const taskQueue = new Queue("tasks", {
  connection: connection as any,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 1000,
    },
  },
});

export const enqueueTask = async (taskId: string, payload: any) => {
  return await taskQueue.add("process-task", { taskId, ...payload });
};

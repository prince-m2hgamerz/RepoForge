import { EventEmitter } from "events";

class StreamStore extends EventEmitter {
  private activeStreams = new Map<string, string>();

  setStream(taskId: string, content: string) {
    this.activeStreams.set(taskId, content);
    this.emit(`stream:${taskId}`, content);
  }

  getStream(taskId: string): string {
    return this.activeStreams.get(taskId) || "";
  }

  clearStream(taskId: string) {
    this.activeStreams.delete(taskId);
    this.emit(`stream:${taskId}`, "");
  }
}

// Global reference to survive Next.js hot-reloads during dev
const globalRef = global as any;
if (!globalRef.streamStore) {
  globalRef.streamStore = new StreamStore();
}

export const streamStore = globalRef.streamStore as StreamStore;

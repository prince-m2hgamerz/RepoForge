import { ChatOpenAI } from "@langchain/openai";
import { ChatAnthropic } from "@langchain/anthropic";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

export const getModel = (provider: string, apiKey: string, modelName: string) => {
  switch (provider) {
    case "openai":
      return new ChatOpenAI({ apiKey, modelName: modelName || "gpt-4o" });

    case "anthropic":
      return new ChatAnthropic({ apiKey, modelName: modelName || "claude-3-5-sonnet-20241022" });

    case "gemini":
      return new ChatGoogleGenerativeAI({ apiKey, model: modelName || "gemini-1.5-pro" });

    case "groq":
      return new ChatOpenAI({
        apiKey,
        modelName: modelName || "llama-3.1-70b-versatile",
        configuration: { baseURL: "https://api.groq.com/openai/v1" },
      });

    case "deepseek":
      return new ChatOpenAI({
        apiKey,
        modelName: modelName || "deepseek-chat",
        configuration: { baseURL: "https://api.deepseek.com/v1" },
      });

    case "openrouter":
      return new ChatOpenAI({
        apiKey,
        modelName: modelName || "openai/gpt-4o",
        configuration: {
          baseURL: "https://openrouter.ai/api/v1",
          defaultHeaders: {
            "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "https://repoforge.ai",
            "X-Title": "RepoForge AI",
          },
        },
      });

    case "ollama": {
      let baseUrl = process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434/v1";
      if (baseUrl.includes("localhost")) {
        baseUrl = baseUrl.replace("localhost", "127.0.0.1");
      }
      return new ChatOpenAI({
        apiKey: "ollama",
        modelName: modelName || "llama3.1",
        configuration: { baseURL: baseUrl },
      });
    }

    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }
};

export interface RepoMetadata {
  framework: string;
  language: string;
  dependencies: string[];
  hasDocker: boolean;
  hasCI: boolean;
}

export async function extractMetadata(files: string[]): Promise<RepoMetadata> {
  const metadata: RepoMetadata = {
    framework: "unknown",
    language: "unknown",
    dependencies: [],
    hasDocker: false,
    hasCI: false,
  };

  if (files.includes("package.json")) {
    metadata.language = "TypeScript/JavaScript";
  } else if (files.some(f => f.endsWith(".py"))) {
    metadata.language = "Python";
  }

  if (files.includes("next.config.js") || files.includes("next.config.mjs")) {
    metadata.framework = "Next.js";
  } else if (files.includes("tailwind.config.js") || files.includes("tailwind.config.ts")) {
    metadata.framework = "Tailwind CSS";
  }

  if (files.includes("Dockerfile") || files.includes("docker-compose.yml")) {
    metadata.hasDocker = true;
  }

  if (files.some(f => f.startsWith(".github/workflows"))) {
    metadata.hasCI = true;
  }

  return metadata;
}

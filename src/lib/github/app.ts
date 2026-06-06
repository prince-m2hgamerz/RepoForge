import { App } from "octokit";

/**
 * Normalizes the private key from env — handles both literal \n strings
 * and actual newlines (from multi-line .env values or base64 encoded keys).
 */
function getPrivateKey(): string {
  const raw = process.env.GITHUB_PRIVATE_KEY ?? "";
  // Strip surrounding quotes if present (some envs wrap in "...")
  const stripped = raw.replace(/^"([\s\S]*)"$/, "$1");
  // Replace literal \n with actual newlines
  return stripped.replace(/\\n/g, "\n");
}

export const getGitHubApp = () => {
  return new App({
    appId: process.env.GITHUB_APP_ID!,
    privateKey: getPrivateKey(),
    oauth: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
    },
    webhooks: {
      secret: process.env.GITHUB_WEBHOOK_SECRET!,
    },
  });
};

export const getInstallationOctokit = async (installationId: number) => {
  const app = getGitHubApp();
  return await app.getInstallationOctokit(installationId);
};

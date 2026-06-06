import { Octokit } from "octokit";

export interface PRMetadata {
  title: string;
  summary: string;
  filesChanged: string[];
  risks: string;
  testingPerformed: string;
  baseBranch?: string;
}

function buildPRBody(metadata: PRMetadata): string {
  return `## Summary
${metadata.summary}

## Files Changed
${metadata.filesChanged.map(f => `- \`${f}\``).join("\n")}

## Risks
${metadata.risks}

## Testing Performed
${metadata.testingPerformed}

---
*Created autonomously by [RepoForge AI](https://repoforge.ai)*`;
}

/**
 * Creates a new PR or updates the body of an existing open PR on the same branch.
 */
export async function createOrUpdatePullRequest(
  octokit: Octokit,
  owner: string,
  repo: string,
  branchName: string,
  metadata: PRMetadata
) {
  const base = metadata.baseBranch ?? "main";
  const body = buildPRBody(metadata);

  // Check if an open PR already exists for this branch
  const { data: existingPRs } = await octokit.rest.pulls.list({
    owner,
    repo,
    head: `${owner}:${branchName}`,
    state: "open",
  });

  if (existingPRs.length > 0) {
    const existing = existingPRs[0];
    const updated = await octokit.rest.pulls.update({
      owner,
      repo,
      pull_number: existing.number,
      title: metadata.title,
      body,
    });
    return { data: updated.data, isNew: false };
  }

  // Create a fresh PR
  const created = await octokit.rest.pulls.create({
    owner,
    repo,
    title: metadata.title,
    head: branchName,
    base,
    body,
  });

  return { data: created.data, isNew: true };
}

// Keep backward compat
export async function createPullRequest(
  octokit: Octokit,
  owner: string,
  repo: string,
  branchName: string,
  metadata: PRMetadata
) {
  return createOrUpdatePullRequest(octokit, owner, repo, branchName, metadata);
}

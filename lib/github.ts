import type { GitHubStats } from "@/lib/types";

function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  try {
    const match = url.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) return null;
    return { owner: match[1], repo: match[2].replace(/\.git$/, "") };
  } catch {
    return null;
  }
}

export async function getGitHubStats(githubUrl: string): Promise<GitHubStats | null> {
  const parsed = parseGitHubUrl(githubUrl);
  if (!parsed) return null;

  const token = process.env.GITHUB_TOKEN;
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  try {
    const res = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
      { headers, next: { revalidate: 21600 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return {
      stars: data.stargazers_count,
      forks: data.forks_count,
      language: data.language ?? null,
      license: data.license?.spdx_id ?? null,
      last_pushed_at: data.pushed_at,
      avatar_url: data.owner?.avatar_url ?? "",
      topics: data.topics ?? [],
      open_issues: data.open_issues_count,
    };
  } catch {
    return null;
  }
}

export async function validateGitHubRepo(
  url: string
): Promise<{ valid: boolean; name: string; description: string }> {
  const parsed = parseGitHubUrl(url);
  if (!parsed) return { valid: false, name: "", description: "" };

  const token = process.env.GITHUB_TOKEN;
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  try {
    const res = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
      { headers }
    );
    if (!res.ok) return { valid: false, name: "", description: "" };
    const data = await res.json();
    return {
      valid: true,
      name: data.name ?? "",
      description: data.description ?? "",
    };
  } catch {
    return { valid: false, name: "", description: "" };
  }
}

export function formatStars(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export function parseGitHubOwnerRepo(url: string) {
  return parseGitHubUrl(url);
}

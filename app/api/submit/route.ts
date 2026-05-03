import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const {
    github_url,
    name,
    short_description,
    event_types,
    categories,
    install_snippet,
    submitter_github,
  } = body;

  const token = process.env.GITHUB_TOKEN;
  const issueRepo = process.env.SUBMIT_ISSUE_REPO; // e.g. "you/claude-hooks-hub"

  if (!token || !issueRepo) {
    return NextResponse.json(
      { success: false, error: "Submission not configured" },
      { status: 500 }
    );
  }

  const issueBody = `## Hook Submission

**GitHub URL:** ${github_url}
**Name:** ${name}
**Short description:** ${short_description}
**Event types:** ${event_types.join(", ")}
**Categories:** ${categories.join(", ")}
**Submitter:** ${submitter_github ?? "_anonymous_"}

${install_snippet ? `### Install snippet\n\`\`\`json\n${install_snippet}\n\`\`\`` : ""}

---
_Submitted via Claude Hooks Hub_`;

  const res = await fetch(`https://api.github.com/repos/${issueRepo}/issues`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: `[Hook Submission] ${name}`,
      body: issueBody,
      labels: ["hook-submission"],
    }),
  });

  if (!res.ok) {
    return NextResponse.json({ success: false }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

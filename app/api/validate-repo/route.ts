import { NextRequest, NextResponse } from "next/server";
import { validateGitHubRepo } from "@/lib/github";

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) {
    return NextResponse.json({ valid: false, name: "", description: "" });
  }
  const result = await validateGitHubRepo(url);
  return NextResponse.json(result);
}

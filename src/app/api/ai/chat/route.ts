import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  message: z.string().trim().min(1).max(4000),
  mode: z.enum(["teacher", "assistant"]).default("teacher"),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please provide a message of up to 4000 characters." }, { status: 400 });
  }

  // Deliberately not connected to a model yet. Authentication, rate limiting,
  // provider selection, and source-grounded retrieval must be added before launch.
  return NextResponse.json(
    { error: "AI tutoring is not enabled yet. The secure provider integration is the next development step." },
    { status: 503 },
  );
}

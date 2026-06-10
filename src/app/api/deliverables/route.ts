import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  const deliverables = await db.deliverable.findMany({
    where: type ? { type } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      workflowRun: { select: { title: true } },
    },
  });

  return NextResponse.json({ deliverables });
}

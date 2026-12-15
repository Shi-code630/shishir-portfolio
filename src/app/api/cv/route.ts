import { NextResponse } from "next/server";
import { sanitizeHeaderFileName } from "@/features/cv/schema";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function HEAD() {
  try {
    const activeCv = await prisma.cv.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      select: { id: true },
    });

    if (!activeCv) {
      return new NextResponse(null, { status: 404 });
    }

    return new NextResponse(null, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Failed to check active CV", error);
    return new NextResponse(null, { status: 500 });
  }
}

export async function GET() {
  try {
    const activeCv = await prisma.cv.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      select: {
        fileName: true,
        mimeType: true,
        data: true,
      },
    });

    if (!activeCv) {
      return NextResponse.json(
        { error: "No active CV found." },
        { status: 404 },
      );
    }

    const { ascii, encoded } = sanitizeHeaderFileName(activeCv.fileName);
    const bytes = new Uint8Array(activeCv.data);

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": activeCv.mimeType,
        "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`,
        "Content-Length": String(bytes.byteLength),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Failed to stream active CV", error);
    return NextResponse.json(
      { error: "Unable to download CV." },
      { status: 500 },
    );
  }
}

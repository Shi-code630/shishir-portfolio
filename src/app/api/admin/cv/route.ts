import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  ALLOWED_CV_MIME_TYPE,
  isPdfBuffer,
  sanitizeCvFileName,
  validateCvMetadata,
} from "@/features/cv/schema";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const activeCv = await prisma.cv.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        size: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ cv: activeCv }, { status: 200 });
  } catch (error) {
    console.error("Failed to load active CV metadata", error);
    return NextResponse.json(
      { error: "Unable to load active CV." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form data." },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Please select a PDF file to upload." },
      { status: 400 },
    );
  }

  const metadataError = validateCvMetadata(file);
  if (metadataError) {
    return NextResponse.json({ error: metadataError }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!isPdfBuffer(buffer)) {
    return NextResponse.json(
      { error: "Invalid file content. Only valid PDF files are allowed." },
      { status: 400 },
    );
  }

  const fileName = sanitizeCvFileName(file.name);

  try {
    const createdCv = await prisma.$transaction(async (tx) => {
      await tx.cv.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      });

      return tx.cv.create({
        data: {
          fileName,
          mimeType: ALLOWED_CV_MIME_TYPE,
          size: buffer.byteLength,
          data: buffer,
          isActive: true,
        },
        select: {
          id: true,
          fileName: true,
          createdAt: true,
        },
      });
    });

    revalidatePath("/");
    revalidatePath("/admin/cv");

    return NextResponse.json(
      {
        id: createdCv.id,
        fileName: createdCv.fileName,
        createdAt: createdCv.createdAt,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save CV in database", error);
    return NextResponse.json(
      { error: "Failed to upload CV. Please try again." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    const targetCv = id
      ? await prisma.cv.findUnique({
          where: { id },
          select: { id: true },
        })
      : await prisma.cv.findFirst({
          where: { isActive: true },
          orderBy: { createdAt: "desc" },
          select: { id: true },
        });

    if (!targetCv) {
      return NextResponse.json(
        { error: "No active CV found to delete." },
        { status: 404 },
      );
    }

    await prisma.cv.delete({
      where: { id: targetCv.id },
    });

    revalidatePath("/");
    revalidatePath("/admin/cv");

    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (error) {
    console.error("Failed to delete CV", error);
    return NextResponse.json(
      { error: "Unable to delete CV. Please try again." },
      { status: 500 },
    );
  }
}

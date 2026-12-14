import { NextResponse } from "next/server";
import { saveUploadedImage } from "@/lib/upload";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Debes adjuntar un archivo de imagen." },
        { status: 400 }
      );
    }

    const result = await saveUploadedImage(file);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al subir la imagen.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

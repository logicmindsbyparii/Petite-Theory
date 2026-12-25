const MAX_SIDE = 1600;
const SMALL_ENOUGH = 500 * 1024;

/** Phone photos are often over the 4 MB upload limit, so scale them down in the browser first. */
export async function shrinkImage(file: File): Promise<File> {
  if (file.size <= SMALL_ENOUGH || file.type === "image/gif") return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    // WebP keeps transparency; browsers that cannot write it return a PNG instead.
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
    if (!blob || blob.size >= file.size) return file;
    const extension = blob.type === "image/webp" ? "webp" : "png";
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + `.${extension}`, { type: blob.type });
  } catch {
    return file; // Not readable here; the server decides.
  }
}

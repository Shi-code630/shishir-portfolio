import { revalidatePath, revalidateTag } from "next/cache";

export function revalidateContent(tag: string, paths: string[]) {
  revalidateTag(tag);
  paths.forEach((path) => revalidatePath(path));
}

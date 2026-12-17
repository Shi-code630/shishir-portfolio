import { revalidatePath, revalidateTag } from "next/cache";

export function revalidateContent(tag: string, paths: string[]) {
  revalidateTag(tag, "max");
  paths.forEach((path) => revalidatePath(path));
}

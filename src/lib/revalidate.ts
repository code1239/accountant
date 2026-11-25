import { revalidatePath } from "next/cache";

/** Refresh every page under the locale after a data mutation. */
export function revalidateApp() {
  revalidatePath("/[locale]", "layout");
}

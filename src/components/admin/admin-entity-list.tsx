import Link from "next/link";
import { DeleteConfirmButton } from "./delete-confirm-button";

type EntityItem = {
  id: string;
  title: string;
  subtitle: string;
  status?: string;
};

type FormAction = (formData: FormData) => Promise<void>;

type AdminEntityListProps = {
  items: EntityItem[];
  editHref: (id: string) => string;
  deleteAction: FormAction;
  toggleAction?: FormAction;
  moveAction?: FormAction;
  emptyMessage: string;
  idFieldName?: string;
};

function getToggleLabel(status?: string) {
  if (status === "Active") return "Deactivate";
  if (status === "Inactive") return "Activate";
  if (status === "Published") return "Unpublish";
  if (status === "Draft") return "Publish";
  return "Toggle";
}

export function AdminEntityList({
  items,
  editHref,
  deleteAction,
  toggleAction,
  moveAction,
  emptyMessage,
  idFieldName = "id",
}: AdminEntityListProps) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-zinc-500">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <article
          key={item.id}
          className="grid gap-4 rounded-xl border border-zinc-200 bg-white p-5 md:grid-cols-[1fr_auto]"
        >
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-semibold">{item.title}</h3>
              {item.status ? (
                <span
                  className={`rounded-full px-2.5 py-1 text-xs ${
                    item.status === "Active" || item.status === "Published"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-zinc-100 text-zinc-600"
                  }`}
                >
                  {item.status}
                </span>
              ) : null}
            </div>
            <p className="mt-2 break-all text-sm text-zinc-600">
              {item.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={editHref(item.id)}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-50"
            >
              Edit
            </Link>
            {toggleAction ? (
              <form action={toggleAction}>
                <input type="hidden" name={idFieldName} value={item.id} />
                <button
                  type="submit"
                  className="rounded-lg border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-50"
                >
                  {getToggleLabel(item.status)}
                </button>
              </form>
            ) : null}
            {moveAction ? (
              <>
                <form action={moveAction}>
                  <input type="hidden" name={idFieldName} value={item.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button
                    type="submit"
                    aria-label={`Move ${item.title} up`}
                    className="rounded-lg border border-zinc-200 px-2.5 py-2 hover:bg-zinc-50"
                  >
                    ↑
                  </button>
                </form>
                <form action={moveAction}>
                  <input type="hidden" name={idFieldName} value={item.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button
                    type="submit"
                    aria-label={`Move ${item.title} down`}
                    className="rounded-lg border border-zinc-200 px-2.5 py-2 hover:bg-zinc-50"
                  >
                    ↓
                  </button>
                </form>
              </>
            ) : null}
            <form action={deleteAction}>
              <input type="hidden" name={idFieldName} value={item.id} />
              <DeleteConfirmButton />
            </form>
          </div>
        </article>
      ))}
    </div>
  );
}

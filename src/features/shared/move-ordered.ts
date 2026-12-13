type OrderedItem = {
  id: string;
  order: number;
};

type Direction = "up" | "down";

export async function moveOrderedItem(
  id: string,
  direction: Direction,
  listAll: () => Promise<OrderedItem[]>,
  persistOrder: (updates: Array<{ id: string; order: number }>) => Promise<void>,
) {
  const items = await listAll();
  const index = items.findIndex((item) => item.id === id);

  if (index === -1) {
    return;
  }

  const targetIndex = direction === "up" ? index - 1 : index + 1;

  if (targetIndex < 0 || targetIndex >= items.length) {
    return;
  }

  const reordered = [...items];
  const [moved] = reordered.splice(index, 1);
  reordered.splice(targetIndex, 0, moved);

  const updates = reordered.map((item, position) => ({
    id: item.id,
    order: position + 1,
  }));

  await persistOrder(updates);
}

/** `custom-finca`, then `custom-finca-2` when that id is taken. */
export const uniqueId = (name: string, taken: readonly { id: string }[]): string => {
  const slug = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const base = `custom-${slug || 'item'}`;
  const ids = new Set(taken.map((item) => item.id));
  let id = base;
  for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
  return id;
};

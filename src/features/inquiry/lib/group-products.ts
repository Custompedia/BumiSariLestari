/** Products under their category heading, in the order they come. */
export function groupProducts<T extends { group: string }>(products: readonly T[]) {
  const groups = new Map<string, T[]>();
  for (const p of products) groups.set(p.group, [...(groups.get(p.group) ?? []), p]);
  return [...groups];
}

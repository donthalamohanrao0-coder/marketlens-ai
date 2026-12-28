// Visit every `sourceIds` array anywhere in a document.
export function walkSourceIds(node: unknown, visit: (ids: string[], where: string) => void, where = "") {
  if (Array.isArray(node)) node.forEach((n, i) => walkSourceIds(n, visit, `${where}[${i}]`));
  else if (node && typeof node === "object")
    for (const [k, v] of Object.entries(node)) {
      if (k === "sourceIds" && Array.isArray(v)) visit(v as string[], `${where}.${k}`);
      else walkSourceIds(v, visit, where ? `${where}.${k}` : k);
    }
}

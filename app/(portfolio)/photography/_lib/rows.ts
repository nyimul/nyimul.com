/**
 * Splits a section's photos, in order, into rows for wide screens.
 *
 * In a row every photo is shown at the same height and the row fills the width exactly (see
 * .ph-row in globals.css), so a row's height depends only on the aspect ratios in it. This picks
 * the split whose rows come closest to a comfortable height, measured on a typical laptop-width
 * column, and never leaves a lone photo at the end unless it is very wide. Narrower screens
 * scale the same rows down; phones ignore them and show one photo per line.
 *
 * Pure and computed on the server, so the page arrives already laid out.
 */

const WIDTH = 1280; // px, the photo column on a laptop
const TARGET = 440; // px, the row height to aim for
const GAP = 24; // px between photos in a row
const MAX = 4; // photos in one row, at most

export function splitRows<T>(items: T[], aspect: (item: T) => number): T[][] {
  const ars = items.map(aspect);
  const n = ars.length;
  const best = Array<number>(n + 1).fill(Infinity);
  const from = Array<number>(n + 1).fill(0);
  best[0] = 0;

  for (let end = 1; end <= n; end++) {
    let sum = 0;
    for (let start = end - 1; start >= 0 && end - start <= MAX; start--) {
      sum += ars[start];
      const count = end - start;
      const height = (WIDTH - (count - 1) * GAP) / sum;
      let cost = ((height - TARGET) / TARGET) ** 2;
      if (count === 1 && sum < 2) cost += 4; // alone on a row, an ordinary photo is huge
      if (best[start] + cost < best[end]) {
        best[end] = best[start] + cost;
        from[end] = start;
      }
    }
  }

  const rows: T[][] = [];
  for (let end = n; end > 0; end = from[end]) rows.unshift(items.slice(from[end], end));
  return rows;
}

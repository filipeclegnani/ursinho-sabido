export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function derangeArray<T>(items: readonly T[]): T[] {
  if (items.length <= 1) return [...items];
  let attempt = shuffleArray(items);
  let tries = 0;
  while (
    tries < 10 &&
    attempt.every((v, idx) => v === items[idx])
  ) {
    attempt = shuffleArray(items);
    tries++;
  }
  return attempt;
}

export function unique<T>(arr: T[], byKey?: keyof T): T[] {
  if (byKey == null) {
    return Array.from(new Set(arr));
  } else {
    return [...new Map(arr.map((item) => [item[byKey], item])).values()];
  }
}

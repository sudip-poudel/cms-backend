export function logAndRethrow(err: any) {
  console.error(err);
  throw err;
}

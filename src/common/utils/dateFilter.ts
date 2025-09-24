export const dateFilter = (from?: Date, to?: Date) => {
  if (from && to) {
    return { $gte: from, $lte: to };
  }
  if (from) {
    return { $gte: from };
  }
  if (to) {
    return { $lte: to };
  }
  return {};
};

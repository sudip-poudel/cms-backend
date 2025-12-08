export const addDelete = (oldIds: string[], newIds: string[]) => {
  const idsToAdd = newIds.filter((id) => !oldIds.includes(id));
  const idsToDelete = oldIds.filter((id) => !newIds.includes(id));
  return { idsToAdd, idsToDelete };
};

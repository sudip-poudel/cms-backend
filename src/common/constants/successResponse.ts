export class SUCCESS {
  static EntityFetched(Entity: string) {
    return `${Entity} fetched successfully`;
  }

  static EntityCreated(Entity: string) {
    return `${Entity} created successfully`;
  }

  static EntityUpdated(Entity: string) {
    return `${Entity} updated successfully`;
  }

  static LoginSuccessful() {
    return `Login successful`;
  }
}

export class SUCCESS {
  static EntityFetched(Entity: string) {
    return `${Entity} fetched successfully`;
  }

  static EntityCreated(Entity: string) {
    return `${Entity} created successfully`;
  }

  static EntityDeleted(Entity: string) {
    return `${Entity} removed successfully`;
  }

  static EntityUpdated(Entity: string) {
    return `${Entity} updated successfully`;
  }

  static LoginSuccessful() {
    return `Login successful`;
  }

  static OtpSent() {
    return `OTP sent successfully`;
  }
}

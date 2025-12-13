export abstract class BaseEvent {
  protected createdAt: Date;

  protected constructor(input?: Partial<BaseEvent>) {
    this.createdAt = new Date();

    if (input) {
      for (const [key, descriptor] of Object.entries(
        Object.getOwnPropertyDescriptors(input),
      )) {
        if (descriptor.get && !descriptor.set) {
          continue;
        }
        (this as any)[key] = descriptor.value;
      }
    }
  }
}

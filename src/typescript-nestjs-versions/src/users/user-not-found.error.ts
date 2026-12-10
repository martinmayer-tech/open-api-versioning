export class UserNotFoundError extends Error {
  constructor(readonly userId: number) {
    super(`No user has id ${userId}.`);
    this.name = 'UserNotFoundError';
  }
}

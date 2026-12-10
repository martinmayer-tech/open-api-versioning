import { User } from './user';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface UserRepository {
  find(id: number): User | undefined;
}

export class InMemoryUserRepository implements UserRepository {
  private readonly users: Map<number, User>;

  constructor(users: Iterable<User>) {
    this.users = new Map([...users].map((u) => [u.id, u]));
  }

  static seeded(): InMemoryUserRepository {
    return new InMemoryUserRepository([
      { id: 1, givenName: 'Ada', familyName: 'Lovelace' },
      { id: 2, givenName: 'Alan', familyName: 'Turing' },
    ]);
  }

  find(id: number): User | undefined {
    return this.users.get(id);
  }
}

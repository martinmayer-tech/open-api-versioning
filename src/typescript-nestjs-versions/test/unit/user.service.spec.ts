import { InMemoryUserRepository } from '../../src/users/user.repository';
import { UserNotFoundError } from '../../src/users/user-not-found.error';
import { UserService } from '../../src/users/user.service';

describe('UserService', () => {
  it('req-003 returns the seeded user 1', () => {
    const service = new UserService(InMemoryUserRepository.seeded());
    expect(service.get(1)).toEqual({ id: 1, givenName: 'Ada', familyName: 'Lovelace' });
    expect(service.get(2).familyName).toBe('Turing');
  });

  it('req-003 throws UserNotFoundError for an unknown id', () => {
    const service = new UserService(InMemoryUserRepository.seeded());
    try {
      service.get(99);
      throw new Error('expected throw');
    } catch (e) {
      expect(e).toBeInstanceOf(UserNotFoundError);
      expect((e as UserNotFoundError).userId).toBe(99);
      expect((e as Error).message).toBe('No user has id 99.');
    }
  });

  it('req-003 reads the injected repository', () => {
    const service = new UserService({
      find: (id) => ({ id, givenName: 'Fake', familyName: 'User' }),
    });
    expect(service.get(7)).toEqual({ id: 7, givenName: 'Fake', familyName: 'User' });
  });
});

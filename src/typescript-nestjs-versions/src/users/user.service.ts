import { Inject, Injectable } from '@nestjs/common';
import { User } from './user';
import { UserNotFoundError } from './user-not-found.error';
import { USER_REPOSITORY, UserRepository } from './user.repository';

@Injectable()
export class UserService {
  constructor(@Inject(USER_REPOSITORY) private readonly repository: UserRepository) {}

  get(id: number): User {
    const user = this.repository.find(id);
    if (!user) throw new UserNotFoundError(id);
    return user;
  }
}

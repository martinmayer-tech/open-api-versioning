import { Module } from '@nestjs/common';
import { USER_REPOSITORY, InMemoryUserRepository } from './user.repository';
import { UserService } from './user.service';

@Module({
  providers: [
    UserService,
    { provide: USER_REPOSITORY, useFactory: () => InMemoryUserRepository.seeded() },
  ],
  exports: [UserService],
})
export class UsersCoreModule {}

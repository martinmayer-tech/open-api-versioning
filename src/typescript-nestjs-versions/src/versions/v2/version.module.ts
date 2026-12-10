import { Module } from '@nestjs/common';
import { UsersCoreModule } from '../../users/users-core.module';
import { UsersController } from './users.controller';

@Module({
  imports: [UsersCoreModule],
  controllers: [UsersController],
})
export class VersionModule {}

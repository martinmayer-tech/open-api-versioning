import { Module } from '@nestjs/common';
import { UsersCoreModule } from '../../users/users-core.module';
import { UsersV2Controller } from './users.controller';

@Module({
  imports: [UsersCoreModule],
  controllers: [UsersV2Controller],
})
export class VersionModule {}

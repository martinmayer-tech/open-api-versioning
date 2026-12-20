import { Module } from '@nestjs/common';
import { UsersCoreModule } from '../../users/users-core.module';
import { Retirement } from '../retirement';
import { UsersV1Controller } from './users.controller';

@Module({
  imports: [UsersCoreModule],
  controllers: [UsersV1Controller],
})
export class VersionModule {}

/** v1 became deprecated on 2026-12-01 and retires at the end of 2027-06-30 (ADR-0021). */
export const RETIREMENT = new Retirement(
  new Date(Date.UTC(2026, 11, 1, 0, 0, 0)),
  new Date(Date.UTC(2027, 5, 30, 23, 59, 59)),
);

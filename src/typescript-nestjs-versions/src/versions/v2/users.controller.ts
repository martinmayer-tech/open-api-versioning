import { Controller, Get, Param } from '@nestjs/common';
import { ParseUserIdPipe } from '../../users/parse-user-id.pipe';
import { UserService } from '../../users/user.service';
import { UserV2 } from './user-v2';

@Controller({ path: 'users', version: '2' })
export class UsersV2Controller {
  constructor(private readonly users: UserService) {}

  @Get(':id')
  get(@Param('id', ParseUserIdPipe) id: number): UserV2 {
    const { givenName, familyName } = this.users.get(id);
    return { id, givenName, familyName };
  }
}

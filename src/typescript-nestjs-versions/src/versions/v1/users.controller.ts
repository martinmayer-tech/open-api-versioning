import { Controller, Get, Param } from '@nestjs/common';
import { ParseUserIdPipe } from '../../users/parse-user-id.pipe';
import { UserService } from '../../users/user.service';
import { UserV1 } from './user.v1';

@Controller({ path: 'users', version: '1' })
export class UsersV1Controller {
  constructor(private readonly users: UserService) {}

  @Get(':id')
  get(@Param('id', ParseUserIdPipe) id: number): UserV1 {
    const { givenName, familyName } = this.users.get(id);
    return { id, name: `${givenName} ${familyName}` };
  }
}

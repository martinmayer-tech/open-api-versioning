import { ArgumentsHost } from '@nestjs/common';
import { UserNotFoundError } from '../../src/users/user-not-found.error';
import { UserNotFoundFilter } from '../../src/users/user-not-found.filter';

describe('UserNotFoundFilter', () => {
  it('req-003 maps UserNotFoundError to a 404 USER_NOT_FOUND body', () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const host = {
      switchToHttp: () => ({ getResponse: () => ({ status }) }),
    } as unknown as ArgumentsHost;

    new UserNotFoundFilter().catch(new UserNotFoundError(42), host);

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith({
      error: { code: 'USER_NOT_FOUND', message: 'No user has id 42.' },
    });
  });
});

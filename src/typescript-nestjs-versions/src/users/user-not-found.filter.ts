import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { UserNotFoundError } from './user-not-found.error';

interface JsonResponse {
  status(code: number): { json(body: unknown): void };
}

@Catch(UserNotFoundError)
export class UserNotFoundFilter implements ExceptionFilter<UserNotFoundError> {
  catch(exception: UserNotFoundError, host: ArgumentsHost): void {
    host
      .switchToHttp()
      .getResponse<JsonResponse>()
      .status(404)
      .json({ error: { code: 'USER_NOT_FOUND', message: exception.message } });
  }
}

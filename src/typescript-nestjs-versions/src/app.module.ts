import { DynamicModule, Module, Type } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { UserNotFoundFilter } from './users/user-not-found.filter';
import { UsersCoreModule } from './users/users-core.module';
import { loadVersionModules } from './versions/load-version-modules';

@Module({})
export class AppModule {
  static register(versionModules: Type[] = loadVersionModules()): DynamicModule {
    return {
      module: AppModule,
      imports: [UsersCoreModule, ...versionModules],
      providers: [{ provide: APP_FILTER, useClass: UserNotFoundFilter }],
    };
  }
}

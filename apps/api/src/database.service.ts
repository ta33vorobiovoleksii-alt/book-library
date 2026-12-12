import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { isAbsolute, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  readonly connection: DatabaseSync;

  constructor(databasePath?: string) {
    const configuredPath = databasePath ?? process.env.SQLITE_DB_PATH;
    const path =
      configuredPath === undefined
        ? resolve(__dirname, '../../../var/data.db')
        : configuredPath === ':memory:'
          ? configuredPath
          : isAbsolute(configuredPath)
            ? configuredPath
            : resolve(process.cwd(), configuredPath);

    this.connection = new DatabaseSync(path, {
      readOnly: path !== ':memory:',
    });
    this.connection.function(
      'unicode_lower',
      (value: string) => value.toLocaleLowerCase(),
    );
  }

  onModuleDestroy(): void {
    this.connection.close();
  }
}

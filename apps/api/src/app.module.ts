import { Module } from '@nestjs/common';
import { AuthorsController } from './authors.controller';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';
import { DatabaseService } from './database.service';

@Module({
  controllers: [AuthorsController, BooksController],
  providers: [
    BooksService,
    {
      provide: DatabaseService,
      useFactory: () => new DatabaseService(),
    },
  ],
})
export class AppModule {}

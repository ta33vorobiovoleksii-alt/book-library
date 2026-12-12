import { Controller, Get } from '@nestjs/common';
import { BooksService } from './books.service';

@Controller('authors')
export class AuthorsController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  findAll() {
    return this.booksService.findAuthors();
  }
}

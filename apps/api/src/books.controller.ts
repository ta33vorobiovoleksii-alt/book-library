import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { BookFiltersDto } from './dto/book-filters.dto';
import { BooksService } from './books.service';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  findAll(@Query() filters: BookFiltersDto) {
    return this.booksService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }
}

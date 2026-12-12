import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { SQLOutputValue } from 'node:sqlite';
import { BookFiltersDto } from './dto/book-filters.dto';
import { DatabaseService } from './database.service';

type Book = {
  id: number;
  title: string;
  publishedYear: number;
  pages: number;
  description: string | null;
  author: {
    id: number;
    name: string;
    country: string | null;
    birthYear: number | null;
  };
};

type Author = {
  id: number;
  name: string;
  country: string | null;
  birthYear: number | null;
};

@Injectable()
export class BooksService {
  constructor(private readonly database: DatabaseService) {}

  findAll(filters: BookFiltersDto): { count: number; items: Book[] } {
    this.validateYearRange(filters);

    const conditions: string[] = [];
    const values: (string | number)[] = [];

    if (filters.q?.trim()) {
      conditions.push(
        '(unicode_lower(b.title) LIKE unicode_lower(?) OR unicode_lower(a.name) LIKE unicode_lower(?))',
      );
      const search = `%${filters.q.trim().toLocaleLowerCase()}%`;
      values.push(search, search);
    }

    if (filters.author !== undefined) {
      conditions.push('a.id = ?');
      values.push(filters.author);
    }

    if (filters.yearFrom !== undefined) {
      conditions.push('b.published_year >= ?');
      values.push(filters.yearFrom);
    }

    if (filters.yearTo !== undefined) {
      conditions.push('b.published_year <= ?');
      values.push(filters.yearTo);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = this.database.connection
      .prepare(
        `SELECT
          b.id,
          b.title,
          b.published_year AS publishedYear,
          b.pages,
          b.description,
          a.id AS authorId,
          a.name AS authorName,
          a.country AS authorCountry,
          a.birth_year AS authorBirthYear
        FROM book b
        INNER JOIN author a ON a.id = b.author_id
        ${where}
        ORDER BY b.id DESC`,
      )
      .all(...values);

    const items = rows.map((row) => this.mapBook(row));
    return { count: items.length, items };
  }

  findOne(id: number): Book {
    const row = this.database.connection
      .prepare(
        `SELECT
          b.id,
          b.title,
          b.published_year AS publishedYear,
          b.pages,
          b.description,
          a.id AS authorId,
          a.name AS authorName,
          a.country AS authorCountry,
          a.birth_year AS authorBirthYear
        FROM book b
        INNER JOIN author a ON a.id = b.author_id
        WHERE b.id = ?`,
      )
      .get(id);

    if (!row) {
      throw new NotFoundException('Книгу не знайдено');
    }

    return this.mapBook(row);
  }

  findAuthors(): Author[] {
    return this.database.connection
      .prepare(
        `SELECT id, name, country, birth_year AS birthYear
        FROM author
        ORDER BY name ASC`,
      )
      .all()
      .map((row) => ({
        id: Number(row.id),
        name: String(row.name),
        country: typeof row.country === 'string' ? row.country : null,
        birthYear: row.birthYear === null ? null : Number(row.birthYear),
      }));
  }

  private validateYearRange(filters: BookFiltersDto): void {
    if (
      filters.yearFrom !== undefined &&
      filters.yearTo !== undefined &&
      filters.yearFrom > filters.yearTo
    ) {
      throw new BadRequestException('yearFrom не може бути більшим за yearTo');
    }
  }

  private mapBook(row: Record<string, SQLOutputValue>): Book {
    return {
      id: Number(row.id),
      title: String(row.title),
      publishedYear: Number(row.publishedYear),
      pages: Number(row.pages),
      description: typeof row.description === 'string' ? row.description : null,
      author: {
        id: Number(row.authorId),
        name: String(row.authorName),
        country: typeof row.authorCountry === 'string' ? row.authorCountry : null,
        birthYear:
          row.authorBirthYear === null ? null : Number(row.authorBirthYear),
      },
    };
  }
}

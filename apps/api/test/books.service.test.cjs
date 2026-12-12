const assert = require('node:assert/strict');
const { test } = require('node:test');
const { BadRequestException } = require('@nestjs/common');
const { BooksService } = require('../dist/books.service');
const { DatabaseService } = require('../dist/database.service');

function createBooksService() {
  const database = new DatabaseService(':memory:');
  database.connection.exec(`
    CREATE TABLE author (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      country TEXT,
      birth_year INTEGER
    );
    CREATE TABLE book (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      published_year INTEGER NOT NULL,
      pages INTEGER NOT NULL,
      description TEXT,
      author_id INTEGER NOT NULL
    );
    INSERT INTO author (id, name, country, birth_year) VALUES
      (1, 'Frank Herbert', 'United States', 1920),
      (2, 'Ursula Le Guin', 'United States', 1929);
    INSERT INTO book (id, title, published_year, pages, description, author_id) VALUES
      (1, 'Dune', 1965, 412, 'Arrakis', 1),
      (2, 'The Left Hand of Darkness', 1969, 304, NULL, 2),
      (3, 'Children of Dune', 1976, 408, NULL, 1),
      (4, 'Кобзар', 1840, 240, NULL, 2);
  `);

  return { database, books: new BooksService(database) };
}

test('filters books by search, author, and published year range', () => {
  const { database, books } = createBooksService();

  try {
    const result = books.findAll({
      q: 'dune',
      author: 1,
      yearFrom: 1960,
      yearTo: 1970,
    });

    assert.equal(result.count, 1);
    assert.equal(result.items[0].title, 'Dune');
    assert.equal(result.items[0].author.name, 'Frank Herbert');
  } finally {
    database.onModuleDestroy();
  }
});

test('rejects a year range where the start is after the end', () => {
  const { database, books } = createBooksService();

  try {
    assert.throws(
      () => books.findAll({ yearFrom: 1970, yearTo: 1960 }),
      BadRequestException,
    );
  } finally {
    database.onModuleDestroy();
  }
});

test('matches Ukrainian text without case sensitivity', () => {
  const { database, books } = createBooksService();

  try {
    const result = books.findAll({ q: 'КОБЗАР' });
    assert.equal(result.count, 1);
    assert.equal(result.items[0].title, 'Кобзар');
  } finally {
    database.onModuleDestroy();
  }
});

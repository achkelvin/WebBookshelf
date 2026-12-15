# WebBookshelf

A small bookshelf app built with plain JavaScript and Bootstrap 5. Books are
kept in the browser's `localStorage`, so the list survives page reloads
without a backend.

## Features

- Add a book with title, author, year and whether you have finished it
- Move books between **Belum selesai dibaca** (unread) and **Selesai dibaca** (finished)
- Edit a book's title, author, year or status with **Ubah** (cancel with **Batal**)
- Delete books, with a confirmation prompt first
- Search by title; the filter stays applied while you edit the shelves

## Run locally

No build step is needed. Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Project layout

| File         | Purpose                                         |
| ------------ | ----------------------------------------------- |
| `index.html` | Page markup and Bootstrap styling               |
| `script.js`  | Book state, rendering, storage and search logic |

## Data format

Books are stored under the `BOOKSHELF_APPS` key as an array of:

```json
{ "id": 1700000000000, "title": "Dune", "author": "Frank Herbert", "year": 1965, "isComplete": true }
```

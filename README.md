# LinkShort API

A simple URL Shortener API built with Node.js and Express.

## Technologies Used

- Node.js
- Express

## Installation

```bash
npm install
```

## Running the Server

Start the server:

```bash
npm start
```

Start in development mode with auto-restart:

```bash
npm run dev
```

The server listens on `process.env.PORT` or defaults to port `3000`.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/links` | Create a new short link |
| `GET` | `/api/links` | Retrieve all stored links |
| `GET` | `/:code` | Redirect to the original URL for the given code |

### Example Request (`POST /api/links`)

```json
{
  "url": "https://www.example.com"
}
```

Example response (`201 Created`):

```json
{
  "code": "aB3x9Q",
  "url": "https://www.example.com",
  "createdAt": "2026-12-29T12:00:00.000Z"
}
```

## Note

All links are stored in memory in an array. Data is not persisted and will reset whenever the server restarts.

# GitHub Gists API Server

A simple HTTP web server API that fetches and returns a GitHub user's public Gists using Node.js and Express.

## Quick Start

### Prerequisites
- Docker (no other software installation required)

### Build and Run with Docker

```bash
docker build -t gists-api .
docker run -p 8080:8080 gists-api
```

### Usage

Once the server is running, you can query any GitHub user's public gists:

```bash
curl http://localhost:8080/octocat
```

Check the server health:

```bash
curl http://localhost:8080/health
```

## API Documentation

### Get User Gists
**Endpoint:** `GET /:username`

**Example Request:**
```bash
curl http://localhost:8080/octocat
```

**Error Responses:**
- `404` - User not found on GitHub
- `403` - GitHub API rate limit exceeded
- `500` - Server error

### Health Check
**Endpoint:** `GET /health`

**Response:**
```json
{
  "status": "healthy"
}
```

## Development

### Local Setup

If you want to run the application locally without Docker:

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Run tests:
```bash
npm test
```

4. Run tests with coverage:
```bash
npm run test:coverage
```

## Testing

The project includes comprehensive automated tests using Jest:

- **Unit Tests** ([githubClient.test.js](tests/githubClient.test.js)): Tests the GitHub client functionality with both real API calls and mocked error scenarios
- **Integration Tests** ([api.test.js](tests/api.test.js)): Tests the Express API endpoints using real GitHub API with the `octocat` user

Run tests:
```bash
npm install
npm test
```

## Project Structure

```
├── src/
│   ├── index.js                # Express app entry point
│   ├── config.js               # Configuration settings
│   ├── githubClient.js         # GitHub API client
│   ├── routes.js               # Express routes
│   └── middleware/
│       └── errorHandler.js     # Error handling middleware
├── tests/
│   ├── api.test.js             # API integration tests
│   └── githubClient.test.js    # GitHub client unit tests
├── Dockerfile                   # Multi-stage Docker build
├── .dockerignore               # Docker ignore patterns
└── package.json                # Dependencies and scripts
```

## Design Decisions

### Technology Stack
- **Node.js with Express**: Chosen for rapid development, native async/await support, and excellent Docker compatibility
- **Axios**: HTTP client for GitHub API requests with built-in timeout and error handling
- **Jest + Supertest**: Testing framework with real API integration tests

### Architecture
- **Separation of Concerns**: GitHub client logic separated from route handlers
- **Error Handling**: Centralized error handling middleware with appropriate HTTP status codes
- **Configuration**: Environment-based configuration with sensible defaults
- **Security**: Non-root user in Docker container, minimal Alpine-based image

### Simplicity Trade-offs
- **No Pagination**: GitHub API returns all gists by default - kept simple as per requirements
- **No Caching**: Not implemented to keep the solution straightforward
- **No Authentication**: Only fetches public gists, no auth needed
- **Stateless**: No database or session management required

### Docker Strategy
- **Multi-stage Build**: Separates dependency installation from runtime for smaller image size
- **Alpine Base**: Uses `node:20-alpine` for minimal footprint (~150MB vs 1GB for full Node image)
- **Non-root User**: Runs as unprivileged user for security best practices
- **Port 8080**: Exposed as per requirements

## Environment Variables

The application supports the following optional environment variables:

- `PORT`: Server port (default: 8080)
- `GITHUB_API_BASE_URL`: GitHub API base URL (default: https://api.github.com)
- `REQUEST_TIMEOUT`: API request timeout in milliseconds (default: 10000)

Example with custom port:
```bash
docker run -p 3000:3000 -e PORT=3000 gists-api
```

## GitHub API Rate Limiting

The GitHub API has a rate limit of 60 requests per hour for unauthenticated requests. If you exceed this limit, the API will return a 403 error with an appropriate message.

---
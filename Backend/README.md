# Backend Service

## Setup

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Environment Variables:**
    Copy `.env.example` to `.env` and update the values.
    ```bash
    cp .env.example .env
    ```

3.  **Run Server:**
    -   Development: `npm run dev`
    -   Production: `npm start`

## Testing

Run tests with:
```bash
npm test
```

## API Documentation

See `API_DOCS.md` for a list of available routes.
Health check: `GET /health`
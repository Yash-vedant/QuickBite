# QuickBite frontend

Open this directory in VS Code. Use Node.js 22. Run `npm ci` and then `npm start`. Open http://localhost:4200/login. The development server proxies /api to http://127.0.0.1:8080. Stop any existing frontend container before running the development server on port 4200.

Docker builds the production Angular bundle and serves it with Nginx. Run `docker compose -f ../compose.yaml up -d --build --wait` to start the full stack from this folder. See the [project guide](../README.md) for accounts and debugging.

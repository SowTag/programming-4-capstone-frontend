# Capstone (frontend)

This project provides a user-facing frontend for the Pathfinder capstone API. It's built on the TanStack Start web application framework using TypeScript and Tailwind.

## Setup

First, copy `.env.example` to `.env` and fill in the missing variables.

Then, run the project using `pnpm dev` to start in development mode or build and serve with `pnpm build` and `pnpm serve` respectively to go production mode. No further configuration is required. The main API must be running.

## Screenshots

Login/signup page

![](./docs/static/images/login.png)

Map view

![](./docs/static/images/map-view.png)

Map editor

![](./docs/static/images/map-editor.png)

Map editor while pathfinding (using A* with Octile distance)

![](./docs/static/images/map-editor-path-found.png)

Server statistics

![](./docs/static/images/server-statistics.png)

Profile update popup

![](./docs/static/images/profile-update.png)


# Military Asset Management System

## Overview

A web application for managing military assets across multiple bases.

## Tech Stack

-   React (Vite)
-   Material UI
-   Node.js
-   Express.js
-   Prisma ORM
-   PostgreSQL (Neon)
-   JWT Authentication

## Features

-   Authentication & RBAC
-   Base Management
-   Equipment Management
-   Inventory Management
-   Purchases
-   Transfers
-   Assignments
-   Audit Logs
-   Dashboard

## Folder Structure

    backend/
    frontend/

## Backend Setup

``` bash
cd backend
npm install
```

Create `.env`

``` env
DATABASE_URL=your_postgresql_connection
JWT_SECRET=your_secret
PORT=5000
```

Run:

``` bash
npx prisma migrate deploy
npm start
```

## Frontend Setup

``` bash
cd frontend
npm install
npm run dev
```

## Main API Endpoints

-   POST /api/v1/auth/register
-   POST /api/v1/auth/login
-   CRUD /api/v1/bases
-   CRUD /api/v1/equipment
-   GET /api/v1/inventory
-   POST /api/v1/purchases
-   POST /api/v1/transfers
-   POST /api/v1/assignments
-   GET /api/v1/audit

## Roles

-   ADMIN
-   BASE_COMMANDER

## Login

Update this section with your working demo credentials before
submission.

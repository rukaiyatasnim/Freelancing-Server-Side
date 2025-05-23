Hirero — Freelance Task Marketplace (Backend)
Developed by: Rukaiya Tasnim

🚀 Purpose
Backend API to support CRUD operations for tasks and user management in the Hirero freelance task marketplace.

🧰 Technologies & Tools Used
Node.js — JavaScript runtime environment

Express.js — Backend web framework for API creation

MongoDB — NoSQL database for storing tasks and user data

Mongoose — ODM for MongoDB schema and querying

Firebase Admin SDK — For authentication verification (optional)

dotenv — Manage environment variables securely

Cors — Enable cross-origin requests

Nodemon — Development tool for auto-restart

🔑 Features & API Endpoints
User Authentication:

Verify user identity (email-based or Firebase token verification)

Task Management:

Create Task — POST /tasks (protected)

Read Tasks: GET /tasks — fetch all tasks

Read Task Detail: GET /tasks/:id (protected)

Update Task: PATCH /tasks/:id (protected)

Delete Task: DELETE /tasks/:id (protected)

User-specific Tasks:

GET /tasks/user/:email — fetch tasks posted by a specific user

Bids Count Update:

Increment bids count on task when bid placed

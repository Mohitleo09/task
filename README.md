# Task Management Application

A production-ready Task Management App built with Next.js (App Router), MongoDB, and modern security practices.

## 🚀 Live URL
[Link to your deployment here] (e.g., https://task-manager.vercel.app)

## 🛠️ Tech Stack
- **Frontend & Backend**: Next.js 16 (App Router)
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT stored in HttpOnly, Secure Cookies
- **Security**: AES-256 for Payload Encryption, Password Hashing with Bcrypt
- **Styling**: Tailwind CSS

## 🏗️ Architecture & Security
### 1. Unified Next.js Architecture
The application leverages Next.js Route Handlers (`src/app/api`) for backend logic and React Client Components for a dynamic frontend, all sharing a single deployment on Vercel.

### 2. Multi-Layer Security
- **Authentication**: JWT-based auth. Tokens are never exposed to JavaScript; they are strictly held in `HttpOnly` cookies to prevent XSS-based token theft.
- **Payload Encryption**: All task-related data can be transmitted in an AES-encrypted format. The client encrypts payloads before transmission, and the server decrypts them upon request.
- **Password Protection**: User passwords are never stored in plain text. They are hashed using a adaptive salt (Bcrypt 12 rounds) before being saved to MongoDB.
- **Authorization**: Strict user-level isolation. Each API request validates the token's user ID to ensure tasks are only accessible by their respective owners.
- **XSS & NoSQL Prevention**: Sanitized inputs and Mongoose query validation protect against injection attacks.

### 3. Functional Features
- **CRUD Operations**: Complete management of Task titles, descriptions, and statuses.
- **Advanced API**: Tasks API supports **pagination**, **status filtering**, and **case-insensitive title search**.
- **Interactive UI**: Clean, responsive layout with real-time feedback and smooth transitions.

## 📚 API Documentation

### Auth APIs
- `POST /api/auth/register`: Create a new user account.
- `POST /api/auth/login`: Authenticate and receive an auth cookie.
- `POST /api/auth/logout`: Clear the authentication cookie.

### Task APIs (Protected)
- `GET /api/tasks?page=1&limit=10&status=pending&search=hello`: List tasks with filters.
- `POST /api/tasks`: Create a new task. Supports encrypted payloads.
- `GET /api/tasks/:id`: Get task details.
- `PUT /api/tasks/:id`: Update task attributes.
- `DELETE /api/tasks/:id`: Permanently remove a task.

#### Sample Encrypted Payload (AES)
To send encrypted data, pack your task object into an `encryptedData` field:
```json
{
  "encryptedData": "U2FsdGVkX1+vYp..."
}
```

## ⚙️ Setup Instructions
1. Clone the repository.
2. Install dependencies: `npm install`
3. Configure your `.env` file:
   ```env
   MONGODB_URI=your_mongodb_atlas_url
   JWT_SECRET=your_jwt_secret
   ENCRYPTION_KEY=your_32_char_key
   NODE_ENV=development
   ```
4. Run locally: `npm run dev`
5. Visit: `http://localhost:3000`

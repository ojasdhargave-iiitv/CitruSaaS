# CitruSaaS

Welcome to **CitruSaaS**, a dynamic web application designed to help developers create, manage, and explore project workspaces effortlessly. CitruSaaS provides a user-friendly interface to manage multiple software projects, execute code, navigate through a built-in file explorer, and quickly inject full-featured modules (like JWT authentication) straight into your source code.

## 🚀 Features

- **Project Management**: Create, load, edit, and delete projects seamlessly. Projects are persisted in an online database, allowing you to access them anytime.
- **Dynamic File Explorer**: Navigate your project's directory structure intuitively. Create and manage files and folders with ease.
- **Code Editor Integration**: Write and manage your code directly in the browser.
- **Module Generator**: Instantly add boilerplate frameworks and modules (like JWT authentication) into your standard `src` directory to kickstart your development.
- **Automated Templates**: Ensure templates are cleanly copied with their respective names and complete code blocks.
- **Database Persistence**: Your project state, files, and folders are safely stored and synced with a PostgreSQL-backed database.

## 🛠️ Tech Stack

### Frontend
- **React 19** with **Vite** for lightning-fast module replacement and building.
- **TypeScript** for robust typing.
- **TailwindCSS** + **Shadcn UI** for beautiful, responsive, and dynamic user interfaces.
- **Axios** for API requests.

### Backend
- **Node.js** with **Express** as the primary web framework.
- **TypeScript** + **tsx** for modern backend execution.
- **Prisma ORM** for elegant database interactions.
- **PostgreSQL** database (integrated with **Supabase**).
- **Zod** for schema validation.
- **Bcrypt** and **JsonWebToken** for security and authentication.
- **Archiver** and **fs-extra** for robust file and compression handling.

## 📦 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- A running instance of PostgreSQL (or a Supabase project)

### Installation

1. **Clone the repository** (if applicable):
   ```bash
   git clone https://github.com/mohitshekhawat123/CitruSaaS.git
   cd CitruSaaS
   ```

2. **Install Backend Dependencies**:
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**:
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Variables**:
   Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`, then fill in your own values (database, Supabase, JWT secret, GitHub OAuth and Dodo Payments keys). Never commit the real `.env` files.

5. **Run Database Migrations**:
   ```bash
   cd backend
   npx prisma migrate dev
   ```

### Running the Application Local Delivery

1. **Start the Backend**:
   ```bash
   cd backend
   npm run dev
   ```

2. **Start the Frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

3. Navigate to `http://localhost:5173` in your browser.

## 🖥️ Integrated Terminal

The IDE has a built-in terminal (the **Terminal** tab in the top bar). It opens a real shell (PowerShell on Windows, your `$SHELL`/bash elsewhere) in a workspace folder materialized from the project's files, streamed over a WebSocket at `/ws/terminal` on the same port as the API.

How it behaves:

- Project files are written to `backend/workspaces/<projectId>/` when the terminal opens. Changed and new text files sync back to the database when the terminal closes (files over 256 KB, binary files, `node_modules/` and `.git/` are skipped; deletions in the terminal are **not** synced — delete files from the file explorer).
- You must be logged in, and the terminal only opens for projects you own.
- Backend secrets (`DATABASE_URL`, `SUPABASE_SECRET_KEY`, `jwt_secret`, `CLIENT_SECRET`, `GEMINI_API_KEY`, …) are **not** passed to the shell environment.
- Sessions are limited (max 3 per user, 1 per project), time out after 15 minutes idle, and are killed on disconnect.

Enabling/disabling (`backend/.env`):

- Local development: enabled by default, nothing to configure.
- `ENABLE_TERMINAL=false` always disables it.
- In production (`NODE_ENV=production`) it is disabled unless you explicitly set `ENABLE_TERMINAL=true`.

> ⚠️ **Security:** the terminal is a real shell on the host machine. It is intended for local development. Do **not** enable it on a public deployment until each session runs inside a sandbox (for example a Docker container per session with CPU/memory/time limits and no access to host files or secrets).

## 🤝 Contributing

Contributions are welcome! Please read our [Code of Conduct](./code_of_conduct.md) first, and refer to our [Security Policy](./security.md) if you are reporting vulnerabilities.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

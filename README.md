# Notes App

A full-stack notes app: sign up, log in, then create, edit, pin, tag and search your notes.

| Layer    | Tech                                              |
| -------- | ------------------------------------------------- |
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios |
| Backend  | Node.js, Express 5, MongoDB (Mongoose), JWT       |

## Features

- Account creation and login with JSON Web Tokens
- Create, edit and delete notes
- Tag notes and pin the important ones to the top
- Search notes by title, content or tag

## Project structure

```
notes_app/
├── backend/              # Express REST API
└── frontend/notes_app/   # React + Vite client
```

## Getting started

### Prerequisites

- Node.js 20 or newer
- A MongoDB database, either local or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Clone

```bash
git clone https://github.com/sachithnim/notes_app.git
cd notes_app
```

### 2. Backend

```bash
cd backend
npm install
npm run dev            # starts the API on http://localhost:8000
```

### 3. Frontend

```bash
cd frontend/notes_app
npm install
npm run dev            # starts the client on http://localhost:5173
```

## Contributing

1. Open an issue describing the bug or feature.
2. Create a branch from `main`, for example `feat/note-colors` or `fix/login-error`.
3. Write commits using [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:` …).
4. Open a pull request that says `Closes #<issue>` and fill in the template.

## License

[MIT](LICENSE)

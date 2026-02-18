# Bib Projekt - Real-Time Library App

This is a real-time library management app built with HTML, CSS, JavaScript, and Node.js.

## Features

- Real-time updates: Changes are instantly reflected across all connected devices
- User accounts with roles (student, teacher, admin)
- Book borrowing and returning
- Announcements and events
- Group management for teachers

## Setup

1. Install Node.js from https://nodejs.org/

2. Install dependencies:
   ```
   npm install
   ```

3. Start the server:
   ```
   npm start
   ```

4. Open your browser to http://localhost:3000

## Real-Time Functionality

- When a user borrows or returns a book, all users see the updated availability instantly
- When an admin creates an announcement, it appears on all users' homepages immediately
- User logins and actions are synchronized across devices

## Development

For development with auto-restart:
```
npm run dev
```

The server saves data to `data.json` for persistence across restarts.
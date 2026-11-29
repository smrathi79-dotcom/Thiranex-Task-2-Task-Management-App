# TaskFlow Manager – Full-Stack Task Management Application

A responsive, full-stack **Task Management Application** built using **React.js, Node.js, Express.js, and MySQL** as part of **Thiranex Internship – Task 2**.

## ✨ Key Features
- **User Authentication & Authorization:** Secure user registration and login using `bcryptjs` password hashing and `JWT` (JSON Web Tokens).
- **Complete Task CRUD:** Create, read, update, and delete personal tasks stored in MySQL.
- **Status & Priority Tracking:** Organize tasks by priority (*Low, Medium, High*) and status (*Pending, In Progress, Completed*).
- **Real-Time Filtering & Search:** Filter tasks by status or search instantly by title.
- **Responsive UI:** Clean, mobile-friendly dashboard built with React and custom CSS Grid/Flexbox.

## 🛠️ Tech Stack
- **Frontend:** React.js (Vite), HTML5, CSS3, JavaScript (ES6+), Axios
- **Backend:** Node.js, Express.js, JWT, bcryptjs
- **Database:** MySQL

## 🚀 Run Locally
1. Import the SQL schema into MySQL (`thiranex_task_db`).
2. Navigate to `server/`, run `npm install`, configure `.env`, and run `node index.js`.
3. Navigate to `client/`, run `npm install`, and run `npm run dev`.
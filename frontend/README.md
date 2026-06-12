# Banterly

Banterly is a scalable real-time chat application built using the MERN stack. It enables seamless one-to-one and group communication with real-time updates powered by WebSockets.

---

## Tech Stack

**Frontend:** React.js
**Backend:** Node.js, Express.js
**Database:** MongoDB
**Real-time Communication:** Socket.io

---

## Features

- User authentication (login and signup)
- Real-time messaging
- Typing indicators
- One-to-one chat
- Group chat functionality
- User search
- Notifications
- Add or remove users in groups

---

## Project Structure

```
Banterly/
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── frontend/
│   ├── src/
│   └── public/
│
├── .gitignore
└── README.md
```

---

## Installation and Setup

### Clone the repository

```bash
git clone https://github.com/aanya053/Banterly.git
cd Banterly
```

### Install dependencies

```bash
npm install
cd frontend
npm install
```

### Environment Variables

Create a `.env` file in the backend folder and add:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### Run the application

Start backend:

```bash
npm run start
```

Start frontend:

```bash
cd frontend
npm start
```

---

## Future Improvements

- File sharing
- Voice and video calling
- UI enhancements

---

## Author

Aanya Mahajan

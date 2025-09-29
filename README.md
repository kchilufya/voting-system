# 🗳️ Voting System

A modern web-based voting system with admin dashboard, built with Node.js, TypeScript, and SQLite.

## Features

- ✅ User registration and authentication with first/last names
- ✅ Admin-only poll creation with secret key access
- ✅ Duplicate vote prevention system
- ✅ Real-time vote results with percentages and visual bars
- ✅ Admin dashboard with comprehensive analytics
- ✅ SQLite database for data persistence
- ✅ Responsive web interface
- ✅ RESTful API architecture

## Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/voting-system.git
   cd voting-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the application**
   ```bash
   npm start
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

## Default Admin Account

- **Username:** `admin`
- **Password:** `admin123`

## Admin Registration

To register as an administrator, use the secret key: `ADMIN_SECRET_KEY_2024`

## Database

This project uses SQLite for data persistence. The database file is created automatically when you first run the application.

- **Database file:** `data/voting_system.db`
- **Schema:** See `schema.sql` for the complete database structure

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - User login

### Polls
- `GET /api/polls` - Get all polls
- `GET /api/polls/:id` - Get specific poll
- `POST /api/polls` - Create poll (Admin only)

### Voting
- `POST /api/votes` - Cast a vote
- `GET /api/polls/:id/votes` - Get poll results
- `GET /api/polls/:pollId/users/:userId/vote` - Check user vote

### Admin
- `GET /api/admin/users` - Get all users
- `GET /api/admin/polls` - Get polls with statistics
- `GET /api/admin/analytics` - System analytics
- `DELETE /api/admin/polls/:id` - Delete poll
- `DELETE /api/admin/users/:id` - Delete user

## Project Structure

```
├── public/                 # Frontend files
│   ├── css/
│   │   └── style.css      # Styling
│   ├── js/
│   │   └── app.js         # Frontend JavaScript
│   └── index.html         # Main HTML file
├── src/                   # Backend TypeScript source
│   ├── config/
│   │   └── database.ts    # Database configuration
│   ├── controllers/       # Request handlers
│   │   ├── admin.ts
│   │   ├── auth.ts
│   │   ├── polls.ts
│   │   └── votes.ts
│   ├── models/           # Data models
│   │   ├── poll.ts
│   │   ├── user.ts
│   │   └── vote.ts
│   ├── routes/
│   │   └── index.ts      # API routes
│   └── app.ts            # Main application
├── data/                 # Database files
├── schema.sql           # Database schema
└── README.md
```

## Tech Stack

- **Backend:** Node.js, Express.js, TypeScript
- **Database:** SQLite3 with custom SQL queries
- **Frontend:** Vanilla JavaScript, HTML5, CSS3
- **Authentication:** Simple credential-based authentication
- **Build Tool:** TypeScript Compiler (tsc)
- **Development:** ts-node for development server

## Development

```bash
# Development mode with auto-reload
npm run dev

# Build for production
npm run build

# Start production build
npm start
```

## Admin Features

Administrators can:
- Create and delete polls
- View all users and their activities
- Access system analytics and statistics
- Delete users and their associated votes
- Promote/demote admin privileges

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Screenshots

### Main Interface
- Clean, modern voting interface
- Real-time results with visual progress bars
- User-friendly poll selection

### Admin Dashboard
- Comprehensive user management
- Poll analytics and statistics
- System-wide voting insights

---

**Made with ❤️ using TypeScript and SQLite**
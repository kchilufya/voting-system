import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = path.join(__dirname, '../../data/voting_system.db');

export class Database {
    private db: sqlite3.Database;

    constructor() {
        this.db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('Error opening database:', err);
            } else {
                console.log('Connected to SQLite database');
                this.initializeTables();
            }
        });
    }

    private initializeTables() {
        // Create users table
        this.db.run(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                firstName TEXT NOT NULL,
                lastName TEXT NOT NULL,
                password TEXT NOT NULL,
                isAdmin BOOLEAN DEFAULT 0,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create polls table
        this.db.run(`
            CREATE TABLE IF NOT EXISTS polls (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                options TEXT NOT NULL,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create votes table
        this.db.run(`
            CREATE TABLE IF NOT EXISTS votes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pollId INTEGER NOT NULL,
                userId INTEGER NOT NULL,
                selectedOption TEXT NOT NULL,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (pollId) REFERENCES polls (id),
                FOREIGN KEY (userId) REFERENCES users (id),
                UNIQUE(pollId, userId)
            )
        `);

        // Insert default admin user if not exists
        this.db.get(
            "SELECT id FROM users WHERE username = 'admin'",
            (err, row) => {
                if (!row) {
                    this.db.run(
                        "INSERT INTO users (username, firstName, lastName, password, isAdmin) VALUES (?, ?, ?, ?, ?)",
                        ['admin', 'System', 'Administrator', 'admin123', 1]
                    );
                }
            }
        );
    }

    getDatabase(): sqlite3.Database {
        return this.db;
    }

    close(): void {
        this.db.close((err) => {
            if (err) {
                console.error('Error closing database:', err);
            } else {
                console.log('Database connection closed');
            }
        });
    }
}

export const database = new Database();
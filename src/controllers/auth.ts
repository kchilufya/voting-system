import { Request, Response } from 'express';
import User from '../models/user';
import { database } from '../config/database';

export class AuthController {
    private db = database.getDatabase();

    register(req: Request, res: Response) {
        const { username, firstName, lastName, password, adminKey } = req.body;
        
        // Validate required fields
        if (!username || !firstName || !lastName || !password) {
            return res.status(400).json({ 
                error: 'All fields are required: username, firstName, lastName, password' 
            });
        }

        // Check if admin key is provided and valid
        const isAdmin = adminKey === 'ADMIN_SECRET_KEY_2024';
        
        // Insert user into database
        this.db.run(
            'INSERT INTO users (username, firstName, lastName, password, isAdmin) VALUES (?, ?, ?, ?, ?)',
            [username, firstName, lastName, password, isAdmin ? 1 : 0],
            function(err) {
                if (err) {
                    if (err.message.includes('UNIQUE constraint failed')) {
                        return res.status(400).json({ error: 'Username already exists' });
                    }
                    return res.status(500).json({ error: 'Database error' });
                }
                
                // Get the inserted user
                const userId = this.lastID;
                const newUser = new User(username, firstName, lastName, password, isAdmin, userId);
                
                res.status(201).json({ 
                    message: `${isAdmin ? 'Admin' : 'User'} registered successfully`, 
                    user: newUser.getUserDetails() 
                });
            }
        );
    }

    login(req: Request, res: Response) {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password required' });
        }

        this.db.get(
            'SELECT * FROM users WHERE username = ?',
            [username],
            (err, row: any) => {
                if (err) {
                    return res.status(500).json({ error: 'Database error' });
                }
                
                if (!row) {
                    return res.status(401).json({ error: 'Invalid credentials' });
                }
                
                const user = User.fromDbRow(row);
                
                if (!user.validatePassword(password)) {
                    return res.status(401).json({ error: 'Invalid credentials' });
                }
                
                res.json({ 
                    message: 'Login successful', 
                    user: user.getUserDetails() 
                });
            }
        );
    }

    // Admin methods
    public getAllUsers(): Promise<User[]> {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT * FROM users', (err, rows: any[]) => {
                if (err) {
                    reject(err);
                } else {
                    const users = rows.map(row => User.fromDbRow(row));
                    resolve(users);
                }
            });
        });
    }

    public deleteUser(userId: number): Promise<boolean> {
        return new Promise((resolve, reject) => {
            this.db.run('DELETE FROM users WHERE id = ?', [userId], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.changes > 0);
                }
            });
        });
    }

    public makeUserAdmin = (req: Request, res: Response) => {
        const userId = parseInt(req.params.id);
        
        this.db.run(
            'UPDATE users SET isAdmin = 1 WHERE id = ?',
            [userId],
            function(err) {
                if (err) {
                    return res.status(500).json({ error: 'Database error' });
                }
                
                if (this.changes === 0) {
                    return res.status(404).json({ error: 'User not found' });
                }
                
                res.json({ message: 'User is now an admin' });
            }
        );
    }

    public removeUserAdmin = (req: Request, res: Response) => {
        const userId = parseInt(req.params.id);
        
        this.db.run(
            'UPDATE users SET isAdmin = 0 WHERE id = ?',
            [userId],
            function(err) {
                if (err) {
                    return res.status(500).json({ error: 'Database error' });
                }
                
                if (this.changes === 0) {
                    return res.status(404).json({ error: 'User not found' });
                }
                
                res.json({ message: 'User is no longer an admin' });
            }
        );
    }
}
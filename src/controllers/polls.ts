import { Request, Response } from 'express';
import { Poll } from '../models/poll';
import { database } from '../config/database';

export class PollsController {
    private db = database.getDatabase();

    public createPoll = (req: Request, res: Response) => {
        const { title, options, adminUserId, isAdmin } = req.body;
        
        // Check if user is admin
        if (!adminUserId || !isAdmin) {
            return res.status(403).json({ 
                error: 'Only administrators can create polls' 
            });
        }
        
        if (!title || !options || options.length < 2) {
            return res.status(400).json({ 
                error: 'Poll must have a title and at least 2 options' 
            });
        }
        
        const poll = new Poll(title, options);
        const pollData = poll.toDbFormat();
        
        this.db.run(
            'INSERT INTO polls (title, options) VALUES (?, ?)',
            [pollData.title, pollData.options],
            function(err) {
                if (err) {
                    return res.status(500).json({ error: 'Database error' });
                }
                
                const pollId = this.lastID;
                poll.id = pollId;
                
                res.status(201).json({
                    message: 'Poll created successfully by admin',
                    poll: poll.getPollDetails()
                });
            }
        );
    }

    public getPolls = (req: Request, res: Response) => {
        this.db.all('SELECT * FROM polls ORDER BY createdAt DESC', (err, rows: any[]) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            
            const polls = rows.map(row => Poll.fromDbRow(row).getPollDetails());
            res.json(polls);
        });
    }

    public getPollById = (req: Request, res: Response) => {
        const id = parseInt(req.params.id);
        
        this.db.get('SELECT * FROM polls WHERE id = ?', [id], (err, row: any) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            
            if (!row) {
                return res.status(404).json({ error: 'Poll not found' });
            }
            
            const poll = Poll.fromDbRow(row);
            res.json(poll.getPollDetails());
        });
    }

    // Admin methods
    public getAllPolls(): Promise<Poll[]> {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT * FROM polls', (err, rows: any[]) => {
                if (err) {
                    reject(err);
                } else {
                    const polls = rows.map(row => Poll.fromDbRow(row));
                    resolve(polls);
                }
            });
        });
    }

    public deletePoll(pollId: number): Promise<boolean> {
        return new Promise((resolve, reject) => {
            this.db.run('DELETE FROM polls WHERE id = ?', [pollId], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.changes > 0);
                }
            });
        });
    }
}
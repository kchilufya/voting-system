import { Request, Response } from 'express';
import { Vote } from '../models/vote';
import { database } from '../config/database';

export class VotesController {
    private db = database.getDatabase();

    public castVote = (req: Request, res: Response) => {
        const { pollId, userId, selectedOption } = req.body;

        if (!pollId || !userId || !selectedOption) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Check if user has already voted on this poll
        this.db.get(
            'SELECT * FROM votes WHERE pollId = ? AND userId = ?',
            [pollId, userId],
            (err, row: any) => {
                if (err) {
                    return res.status(500).json({ error: 'Database error' });
                }

                if (row) {
                    return res.status(400).json({ 
                        error: 'You have already voted on this poll',
                        alreadyVoted: true,
                        previousVote: row.selectedOption
                    });
                }

                // Cast new vote
                this.db.run(
                    'INSERT INTO votes (pollId, userId, selectedOption) VALUES (?, ?, ?)',
                    [pollId, userId, selectedOption],
                    function(err) {
                        if (err) {
                            return res.status(500).json({ error: 'Database error' });
                        }

                        const vote = new Vote(pollId, userId, selectedOption, this.lastID);
                        res.json({ 
                            message: `Vote cast successfully for poll ${pollId}`,
                            vote: vote.getVoteDetails()
                        });
                    }
                );
            }
        );
    }

    public getVotesForPoll = (req: Request, res: Response) => {
        const pollId = parseInt(req.params.id);
        
        this.db.all(
            'SELECT * FROM votes WHERE pollId = ?',
            [pollId],
            (err, rows: any[]) => {
                if (err) {
                    return res.status(500).json({ error: 'Database error' });
                }

                // Calculate vote counts by option
                const voteCounts: { [key: string]: number } = {};
                rows.forEach(row => {
                    voteCounts[row.selectedOption] = (voteCounts[row.selectedOption] || 0) + 1;
                });

                res.json({
                    pollId: pollId,
                    totalVotes: rows.length,
                    voteCounts: voteCounts,
                    votes: rows.map(row => Vote.fromDbRow(row).getVoteDetails())
                });
            }
        );
    }

    public getUserVoteForPoll = (req: Request, res: Response) => {
        const pollId = parseInt(req.params.pollId);
        const userId = parseInt(req.params.userId);
        
        this.db.get(
            'SELECT * FROM votes WHERE pollId = ? AND userId = ?',
            [pollId, userId],
            (err, row: any) => {
                if (err) {
                    return res.status(500).json({ error: 'Database error' });
                }

                if (row) {
                    const vote = Vote.fromDbRow(row);
                    res.json({ 
                        hasVoted: true, 
                        vote: vote.getVoteDetails() 
                    });
                } else {
                    res.json({ 
                        hasVoted: false 
                    });
                }
            }
        );
    }

    // Admin methods
    public getAllVotes(): Promise<Vote[]> {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT * FROM votes', (err, rows: any[]) => {
                if (err) {
                    reject(err);
                } else {
                    const votes = rows.map(row => Vote.fromDbRow(row));
                    resolve(votes);
                }
            });
        });
    }

    public deleteVotesForPoll(pollId: number): Promise<void> {
        return new Promise((resolve, reject) => {
            this.db.run('DELETE FROM votes WHERE pollId = ?', [pollId], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            });
        });
    }

    public deleteVotesByUser(userId: number): Promise<void> {
        return new Promise((resolve, reject) => {
            this.db.run('DELETE FROM votes WHERE userId = ?', [userId], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            });
        });
    }
}
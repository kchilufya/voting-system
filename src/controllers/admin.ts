import { Request, Response } from 'express';
import { AuthController } from './auth';
import { PollsController } from './polls';
import { VotesController } from './votes';
import { Poll } from '../models/poll';
import { Vote } from '../models/vote';

export class AdminController {
    private authController: AuthController;
    private pollsController: PollsController;
    private votesController: VotesController;

    constructor(authController: AuthController, pollsController: PollsController, votesController: VotesController) {
        this.authController = authController;
        this.pollsController = pollsController;
        this.votesController = votesController;
    }

    public getAllUsers = async (req: Request, res: Response) => {
        try {
            const users = await this.authController.getAllUsers();
            res.json({
                totalUsers: users.length,
                users: users.map(user => user.getUserDetails())
            });
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch users' });
        }
    }

    public getAllPollsWithStats = async (req: Request, res: Response) => {
        try {
            const polls = await this.pollsController.getAllPolls();
            const votes = await this.votesController.getAllVotes();
            
            const pollsWithStats = polls.map((poll: Poll) => {
                const pollVotes = votes.filter((vote: Vote) => vote.pollId === poll.id);
                const voteCounts: { [key: string]: number } = {};
                
                pollVotes.forEach((vote: Vote) => {
                    voteCounts[vote.selectedOption] = (voteCounts[vote.selectedOption] || 0) + 1;
                });

                return {
                    ...poll.getPollDetails(),
                    totalVotes: pollVotes.length,
                    voteCounts: voteCounts,
                    voters: pollVotes.map((vote: Vote) => vote.userId)
                };
            });

            res.json({
                totalPolls: polls.length,
                polls: pollsWithStats
            });
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch polls with stats' });
        }
    }

    public deletePoll = async (req: Request, res: Response) => {
        const pollId = parseInt(req.params.id);
        
        try {
            const success = await this.pollsController.deletePoll(pollId);
            if (success) {
                await this.votesController.deleteVotesForPoll(pollId);
                res.json({ message: 'Poll and associated votes deleted successfully' });
            } else {
                res.status(404).json({ error: 'Poll not found' });
            }
        } catch (error) {
            res.status(500).json({ error: 'Failed to delete poll' });
        }
    }

    public deleteUser = async (req: Request, res: Response) => {
        const userId = parseInt(req.params.id);
        
        try {
            const success = await this.authController.deleteUser(userId);
            if (success) {
                await this.votesController.deleteVotesByUser(userId);
                res.json({ message: 'User and associated votes deleted successfully' });
            } else {
                res.status(404).json({ error: 'User not found' });
            }
        } catch (error) {
            res.status(500).json({ error: 'Failed to delete user' });
        }
    }

    public getAnalytics = async (req: Request, res: Response) => {
        try {
            const users = await this.authController.getAllUsers();
            const polls = await this.pollsController.getAllPolls();
            const votes = await this.votesController.getAllVotes();

            const totalUsers = users.length;
            const totalPolls = polls.length;
            const totalVotes = votes.length;
            
            const userVoteCounts: { [key: number]: number } = {};
            votes.forEach((vote: Vote) => {
                if (vote.userId) {
                    userVoteCounts[vote.userId] = (userVoteCounts[vote.userId] || 0) + 1;
                }
            });

            const mostActiveUsers = Object.entries(userVoteCounts)
                .map(([userId, voteCount]) => ({
                    userId: parseInt(userId),
                    username: users.find(u => u.id === parseInt(userId))?.username || 'Unknown',
                    voteCount
                }))
                .sort((a, b) => b.voteCount - a.voteCount)
                .slice(0, 5);

            const pollVoteCounts: { [key: number]: number } = {};
            votes.forEach((vote: Vote) => {
                if (vote.pollId) {
                    pollVoteCounts[vote.pollId] = (pollVoteCounts[vote.pollId] || 0) + 1;
                }
            });

            const mostPopularPolls = Object.entries(pollVoteCounts)
                .map(([pollId, voteCount]) => ({
                    pollId: parseInt(pollId),
                    title: polls.find((p: Poll) => p.id === parseInt(pollId))?.title || 'Unknown',
                    voteCount
                }))
                .sort((a, b) => b.voteCount - a.voteCount)
                .slice(0, 5);

            res.json({
                summary: {
                    totalUsers,
                    totalPolls,
                    totalVotes,
                    averageVotesPerPoll: totalPolls > 0 ? Math.round(totalVotes / totalPolls * 100) / 100 : 0,
                    averageVotesPerUser: totalUsers > 0 ? Math.round(totalVotes / totalUsers * 100) / 100 : 0
                },
                mostActiveUsers,
                mostPopularPolls
            });
        } catch (error) {
            res.status(500).json({ error: 'Failed to generate analytics' });
        }
    }
}
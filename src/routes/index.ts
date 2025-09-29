import { Router } from 'express';
import { AuthController } from '../controllers/auth';
import { PollsController } from '../controllers/polls';
import { VotesController } from '../controllers/votes';
import { AdminController } from '../controllers/admin';

const router = Router();

// Initialize controllers
const authController = new AuthController();
const pollsController = new PollsController();
const votesController = new VotesController();
const adminController = new AdminController(authController, pollsController, votesController);

// Auth routes
router.post('/register', authController.register.bind(authController));
router.post('/login', authController.login.bind(authController));

// Poll routes
router.post('/polls', pollsController.createPoll);
router.get('/polls', pollsController.getPolls);
router.get('/polls/:id', pollsController.getPollById);

// Vote routes
router.post('/votes', votesController.castVote);
router.get('/polls/:id/votes', votesController.getVotesForPoll);
router.get('/polls/:pollId/users/:userId/vote', votesController.getUserVoteForPoll);

// Admin routes
router.get('/admin/users', adminController.getAllUsers);
router.get('/admin/polls', adminController.getAllPollsWithStats);
router.get('/admin/analytics', adminController.getAnalytics);
router.delete('/admin/polls/:id', adminController.deletePoll);
router.delete('/admin/users/:id', adminController.deleteUser);
router.put('/admin/users/:id/make-admin', authController.makeUserAdmin);
router.put('/admin/users/:id/remove-admin', authController.removeUserAdmin);

export default router;
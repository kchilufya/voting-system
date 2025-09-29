import express from 'express';
import path from 'path';
import routes from './routes/index';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files - adjust path for production
const publicPath = NODE_ENV === 'production' 
  ? path.join(__dirname, '../public')
  : path.join(__dirname, '../public');

app.use(express.static(publicPath));

// Routes
app.use('/api', routes);

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(publicPath, 'index.html'));
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🗳️ Voting System running on http://localhost:${PORT} (${NODE_ENV})`);
});
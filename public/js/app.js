class VotingApp {
    constructor() {
        this.currentUser = null;
        this.polls = [];
        this.userVotes = {};
        this.initializeEventListeners();
        this.loadPolls();
    }

    initializeEventListeners() {
        // Auth buttons
        document.getElementById('showLogin').addEventListener('click', () => this.showAuthModal('login'));
        document.getElementById('showRegister').addEventListener('click', () => this.showAuthModal('register'));
        document.getElementById('logout').addEventListener('click', () => this.logout());
        
        // Modal close
        document.querySelector('.close').addEventListener('click', () => this.closeModal());
        document.getElementById('authModal').addEventListener('click', (e) => {
            if (e.target === document.getElementById('authModal')) {
                this.closeModal();
            }
        });
        
        // Auth forms
        document.getElementById('loginBtn').addEventListener('click', () => this.login());
        document.getElementById('registerBtn').addEventListener('click', () => this.register());
        
        // Poll creation
        document.getElementById('addOption').addEventListener('click', () => this.addOption());
        document.getElementById('createPoll').addEventListener('click', () => this.createPoll());
        document.getElementById('refreshPolls').addEventListener('click', () => this.loadPolls());
        
        // Enter key handlers
        document.getElementById('loginPassword').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.login();
        });
        document.getElementById('registerPassword').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.register();
        });
    }

    showAuthModal(type) {
        const modal = document.getElementById('authModal');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        if (type === 'login') {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
        } else {
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
        }
        
        modal.style.display = 'block';
    }

    closeModal() {
        document.getElementById('authModal').style.display = 'none';
    }

    async register() {
        const username = document.getElementById('registerUsername').value;
        const firstName = document.getElementById('registerFirstName').value;
        const lastName = document.getElementById('registerLastName').value;
        const password = document.getElementById('registerPassword').value;
        const adminKey = document.getElementById('adminKey').value;
        
        if (!username || !firstName || !lastName || !password) {
            this.showMessage('Please fill all required fields', 'error');
            return;
        }
        
        try {
            const requestBody = { 
                username, 
                firstName, 
                lastName, 
                password 
            };
            
            if (adminKey) {
                requestBody.adminKey = adminKey;
            }
            
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.showMessage(data.message, 'success');
                this.closeModal();
                this.clearForm('register');
            } else {
                this.showMessage(data.error || 'Registration failed', 'error');
            }
        } catch (error) {
            this.showMessage('Network error', 'error');
        }
    }

    async login() {
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        
        if (!username || !password) {
            this.showMessage('Please fill all fields', 'error');
            return;
        }
        
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.currentUser = data.user;
                this.showDashboard();
                this.showMessage('Login successful!', 'success');
                this.closeModal();
                this.clearForm('login');
                await this.loadPolls(); // Load polls with user vote tracking
            } else {
                this.showMessage(data.error || 'Login failed', 'error');
            }
        } catch (error) {
            this.showMessage('Network error', 'error');
        }
    }

    logout() {
        this.currentUser = null;
        this.userVotes = {}; // Clear user vote tracking
        this.showWelcome();
        this.showMessage('Logged out successfully', 'info');
        this.loadPolls(); // Reload polls without user-specific data
    }

    showDashboard() {
        document.getElementById('welcomeMessage').style.display = 'none';
        document.getElementById('dashboard').style.display = 'block';
        document.getElementById('showLogin').style.display = 'none';
        document.getElementById('showRegister').style.display = 'none';
        document.getElementById('logout').style.display = 'inline-block';
        
        const userDisplay = this.currentUser.fullName || this.currentUser.username;
        document.getElementById('currentUser').innerHTML = `
            Logged in as: <strong>${userDisplay}</strong>
            ${this.currentUser.isAdmin ? '<span class="admin-badge">ADMIN</span>' : ''}
        `;

        // Show/hide poll creation based on admin status
        const createPollSection = document.querySelector('.create-poll');
        if (this.currentUser.isAdmin) {
            createPollSection.style.display = 'block';
            createPollSection.querySelector('h2').textContent = 'Create New Poll (Admin Only)';
        } else {
            createPollSection.style.display = 'none';
        }
    }

    showWelcome() {
        document.getElementById('welcomeMessage').style.display = 'block';
        document.getElementById('dashboard').style.display = 'none';
        document.getElementById('showLogin').style.display = 'inline-block';
        document.getElementById('showRegister').style.display = 'inline-block';
        document.getElementById('logout').style.display = 'none';
    }

    addOption() {
        const container = document.getElementById('optionsContainer');
        const optionCount = container.children.length + 1;
        const newOption = document.createElement('input');
        newOption.type = 'text';
        newOption.className = 'option-input';
        newOption.placeholder = `Option ${optionCount}`;
        newOption.required = true;
        container.appendChild(newOption);
    }

    async createPoll() {
        if (!this.currentUser.isAdmin) {
            this.showMessage('Only administrators can create polls', 'error');
            return;
        }

        const title = document.getElementById('pollTitle').value;
        const optionInputs = document.querySelectorAll('.option-input');
        const options = Array.from(optionInputs).map(input => input.value).filter(value => value.trim());
        
        if (!title || options.length < 2) {
            this.showMessage('Please provide a title and at least 2 options', 'error');
            return;
        }
        
        try {
            const response = await fetch('/api/polls', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    title, 
                    options,
                    adminUserId: this.currentUser.id,
                    isAdmin: this.currentUser.isAdmin
                })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.showMessage('Poll created successfully!', 'success');
                this.clearPollForm();
                this.loadPolls();
            } else {
                this.showMessage(data.error || 'Failed to create poll', 'error');
            }
        } catch (error) {
            this.showMessage('Network error', 'error');
        }
    }

    async loadPolls() {
        try {
            const response = await fetch('/api/polls');
            const polls = await response.json();
            this.polls = polls;
            
            // Load user votes if logged in
            if (this.currentUser) {
                await this.loadUserVotes();
            }
            
            this.renderPolls();
        } catch (error) {
            this.showMessage('Failed to load polls', 'error');
        }
    }

    async loadUserVotes() {
        this.userVotes = {};
        
        for (const poll of this.polls) {
            try {
                const response = await fetch(`/api/polls/${poll.id}/users/${this.currentUser.id}/vote`);
                const data = await response.json();
                
                if (data.hasVoted) {
                    this.userVotes[poll.id] = data.vote.selectedOption;
                }
            } catch (error) {
                console.error(`Failed to load vote for poll ${poll.id}`);
            }
        }
    }

    async renderPolls() {
        const pollsList = document.getElementById('pollsList');
        
        if (this.polls.length === 0) {
            pollsList.innerHTML = '<p>No polls available. Create the first one!</p>';
            return;
        }

        // Get vote counts for all polls
        const pollsWithVotes = await Promise.all(
            this.polls.map(async (poll) => {
                const voteData = await this.loadVoteResults(poll.id);
                return { ...poll, voteData };
            })
        );
        
        pollsList.innerHTML = pollsWithVotes.map(poll => {
            const userVoted = this.currentUser && this.userVotes[poll.id];
            const voteCounts = poll.voteData?.voteCounts || {};
            const totalVotes = poll.voteData?.totalVotes || 0;
            
            return `
                <div class="poll-item">
                    <div class="poll-title">${poll.title}</div>
                    <div class="poll-meta">Total votes: ${totalVotes}</div>
                    ${userVoted ? `<div class="user-vote-info">✓ You voted for: <strong>${userVoted}</strong></div>` : ''}
                    <div class="poll-options">
                        ${poll.options.map(option => {
                            const voteCount = voteCounts[option] || 0;
                            const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
                            const isUserChoice = userVoted === option;
                            
                            return `
                                <button class="option-btn ${userVoted ? 'disabled' : ''} ${isUserChoice ? 'user-voted' : ''}" 
                                        onclick="app.vote(${poll.id}, '${option}')"
                                        ${userVoted ? 'disabled' : ''}>
                                    <div class="option-content">
                                        <span class="option-text">${option}</span>
                                        <span class="vote-count">${voteCount} votes (${percentage}%)</span>
                                    </div>
                                    ${totalVotes > 0 ? `<div class="vote-bar" style="width: ${percentage}%"></div>` : ''}
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    async vote(pollId, selectedOption) {
        if (!this.currentUser) {
            this.showMessage('Please login to vote', 'error');
            return;
        }

        // Check if user already voted (client-side check)
        if (this.userVotes[pollId]) {
            this.showMessage(`You already voted for "${this.userVotes[pollId]}" on this poll`, 'error');
            return;
        }
        
        try {
            const response = await fetch('/api/votes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    pollId: pollId,
                    userId: this.currentUser.id,
                    selectedOption: selectedOption
                })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.showMessage('Vote cast successfully!', 'success');
                this.userVotes[pollId] = selectedOption; // Update local tracking
                this.loadPolls(); // Refresh polls with new vote counts
            } else {
                if (data.alreadyVoted) {
                    this.showMessage(`You already voted for "${data.previousVote}" on this poll`, 'error');
                    this.userVotes[pollId] = data.previousVote; // Update local tracking
                    this.renderPolls(); // Refresh display
                } else {
                    this.showMessage(data.error || 'Failed to cast vote', 'error');
                }
            }
        } catch (error) {
            this.showMessage('Network error', 'error');
        }
    }

    async loadVoteResults(pollId) {
        try {
            const response = await fetch(`/api/polls/${pollId}/votes`);
            const data = await response.json();
            return data;
        } catch (error) {
            this.showMessage('Failed to load vote results', 'error');
            return { voteCounts: {}, totalVotes: 0 };
        }
    }

    clearForm(type) {
        if (type === 'login') {
            document.getElementById('loginUsername').value = '';
            document.getElementById('loginPassword').value = '';
        } else if (type === 'register') {
            document.getElementById('registerUsername').value = '';
            document.getElementById('registerFirstName').value = '';
            document.getElementById('registerLastName').value = '';
            document.getElementById('registerPassword').value = '';
            document.getElementById('adminKey').value = '';
        }
    }

    clearPollForm() {
        document.getElementById('pollTitle').value = '';
        const container = document.getElementById('optionsContainer');
        container.innerHTML = `
            <input type="text" class="option-input" placeholder="Option 1" required>
            <input type="text" class="option-input" placeholder="Option 2" required>
        `;
    }

    showMessage(message, type) {
        const messagesContainer = document.getElementById('messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;
        
        messagesContainer.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
}

// Initialize the app
const app = new VotingApp();
class User {
    id?: number; // Optional for new users
    username: string;
    firstName: string;
    lastName: string;
    private password: string;
    isAdmin: boolean;
    createdAt?: Date;

    constructor(username: string, firstName: string, lastName: string, password: string, isAdmin: boolean = false, id?: number) {
        this.id = id;
        this.username = username;
        this.firstName = firstName;
        this.lastName = lastName;
        this.password = password;
        this.isAdmin = isAdmin;
        this.createdAt = new Date();
    }

    validatePassword(password: string): boolean {
        return this.password === password;
    }

    getUserDetails() {
        return {
            id: this.id,
            username: this.username,
            firstName: this.firstName,
            lastName: this.lastName,
            fullName: `${this.firstName} ${this.lastName}`,
            isAdmin: this.isAdmin,
            createdAt: this.createdAt
        };
    }

    getFullName(): string {
        return `${this.firstName} ${this.lastName}`;
    }

    makeAdmin() {
        this.isAdmin = true;
    }

    removeAdmin() {
        this.isAdmin = false;
    }

    // Database helper methods
    static fromDbRow(row: any): User {
        return new User(
            row.username,
            row.firstName,
            row.lastName,
            row.password,
            Boolean(row.isAdmin),
            row.id
        );
    }
}

export default User;
export class Poll {
    id?: number;
    title: string;
    options: string[];
    createdAt?: Date;

    constructor(title: string, options: string[], id?: number) {
        this.id = id;
        this.title = title;
        this.options = options;
        this.createdAt = new Date();
    }

    getPollDetails() {
        return {
            id: this.id,
            title: this.title,
            options: this.options,
            createdAt: this.createdAt
        };
    }

    // Database helper methods
    static fromDbRow(row: any): Poll {
        return new Poll(
            row.title,
            JSON.parse(row.options), // Parse JSON string back to array
            row.id
        );
    }

    toDbFormat() {
        return {
            title: this.title,
            options: JSON.stringify(this.options) // Convert array to JSON string
        };
    }
}
export class Vote {
    id?: number;
    pollId: number;
    userId: number;
    selectedOption: string;
    timestamp?: Date;

    constructor(pollId: number, userId: number, selectedOption: string, id?: number) {
        this.id = id;
        this.pollId = pollId;
        this.userId = userId;
        this.selectedOption = selectedOption;
        this.timestamp = new Date();
    }

    getVoteDetails() {
        return {
            id: this.id,
            pollId: this.pollId,
            userId: this.userId,
            selectedOption: this.selectedOption,
            timestamp: this.timestamp
        };
    }

    // Database helper methods
    static fromDbRow(row: any): Vote {
        return new Vote(
            row.pollId,
            row.userId,
            row.selectedOption,
            row.id
        );
    }
}
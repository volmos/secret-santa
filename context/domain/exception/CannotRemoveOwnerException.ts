
export class CannotRemoveOwnerException extends Error {
    constructor() {
        super('The owner cannot be removed from the game');
    }
}

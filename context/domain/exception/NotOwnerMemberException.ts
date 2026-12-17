export class NotOwnerMemberException extends Error {

    constructor(action = 'resolve the game') {
        super(`Only the owner can ${action}`);
    }

}

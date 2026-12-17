
export class NoSolutionFoundException extends Error {

    constructor(message = 'No solution found') {
        super(message);
    }

}

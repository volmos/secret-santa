import {NoSolutionFoundException} from "@/context/domain/exception/NoSolutionFoundException";

/** No single chain covering everybody respects the exclusions (a free draw might still be possible). */
export class NoCircleFoundException extends NoSolutionFoundException {
    constructor() {
        super('No single circle found');
    }
}

import {ValidationException} from "@/context/domain/exception/ValidationException";

export class MemberName {

    public static readonly MIN_LENGTH = 2;
    public static readonly MAX_LENGTH = 100;

    public constructor(private readonly value: string) {
    }

    public static create(value: string): MemberName {
        const normalized = value.trim().replace(/\s+/g, ' ');
        if (normalized.length < MemberName.MIN_LENGTH || normalized.length > MemberName.MAX_LENGTH) {
            throw new ValidationException('Invalid member name');
        }
        return new MemberName(normalized);
    }

    public equals(other: MemberName): boolean {
        return this.value === other.value;
    }

    /**
     * Two names are considered the same person when they only differ in case or accents
     * ("Ángel" and "angel"), so the family doesn't end up with two entries for one person.
     */
    public isSimilarTo(other: MemberName): boolean {
        return this.value.localeCompare(other.value, 'es', {sensitivity: 'base'}) === 0;
    }

    public toString(): string {
        return this.value;
    }

}

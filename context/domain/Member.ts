import {MemberSecret} from "@/context/domain/MemberSecret";
import {MemberName} from "@/context/domain/MemberName";
import {ValidationException} from "@/context/domain/exception/ValidationException";

export interface MemberPrimitives {
    name: string;
    secret: string;
    membersToAvoid: string[];
    /** Gift ideas ("letter to Santa"). Only the member and whoever gives them a present can read them. */
    wishes?: string;
}

export class Member {

    public static readonly MAX_WISHES_LENGTH = 1000;

    constructor(
        public readonly name: MemberName,
        public readonly secret: MemberSecret,
        public membersToAvoid: MemberName[],
        public wishes: string = '',
    ) {
    }

    public static create(name: MemberName, secret: MemberSecret) {
        return new Member(name, secret, []);
    }

    public static fromPrimitives(primitives: MemberPrimitives) {
        return new Member(
            new MemberName(primitives.name),
            new MemberSecret(primitives.secret),
            primitives.membersToAvoid.map(name => new MemberName(name)),
            primitives.wishes ?? '',
        );
    }

    public toPrimitives(): Required<MemberPrimitives> {
        return {
            name: this.name.toString(),
            secret: this.secret.toString(),
            membersToAvoid: this.membersToAvoid.map(name => name.toString()),
            wishes: this.wishes,
        }
    }

    public updateMembersToAvoid(membersToAvoid: MemberName[]) {
        this.membersToAvoid = membersToAvoid;
    }

    public stopAvoiding(name: MemberName) {
        this.membersToAvoid = this.membersToAvoid.filter(avoided => !avoided.equals(name));
    }

    public updateWishes(wishes: string) {
        const normalized = wishes.trim();
        if (normalized.length > Member.MAX_WISHES_LENGTH) {
            throw new ValidationException('Wishes too long');
        }
        this.wishes = normalized;
    }

    public hasSecret(secret?: MemberSecret) {
        return this.secret.equals(secret);
    }

    public hasName(name: MemberName) {
        return this.name.equals(name);
    }

    public hasSimilarName(member: Member) {
        return this.name.isSimilarTo(member.name);
    }

    public excludes(candidate: Member) {
        return this.membersToAvoid.some(memberToAvoid => candidate.hasName(memberToAvoid));
    }
}

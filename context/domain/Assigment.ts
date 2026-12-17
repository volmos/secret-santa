import {Member} from "@/context/domain/Member";
import {IllegalStateException} from "@/context/domain/exception/IllegalStateException";
import {MemberSecret} from "@/context/domain/MemberSecret";
import {MemberName} from "@/context/domain/MemberName";

/**
 * Who gives a present to whom. Givers are identified by their secret, receivers by their name.
 * (The class keeps its historical spelling because it matches the field persisted in MongoDB.)
 */
export class Assigment {

    constructor(private readonly value: { giver: MemberSecret, receiver: MemberName }[]) {
    }

    public static fromPrimitives(primitives: Record<string, string>) {
        return new Assigment(Object.entries(primitives).map(([giver, receiver]) => ({
                giver: new MemberSecret(giver),
                receiver: new MemberName(receiver)
            })
        ));
    }

    public static create() {
        return new Assigment([]);
    }

    public toPrimitives(): Record<string, string> {
        return Object.fromEntries(this.value.map(({giver, receiver}) => [giver.toString(), receiver.toString()]));
    }

    public add(member: Member, memberToAssign: Member) {
        if (this.hasGiver(member)) {
            throw new IllegalStateException('Member already has a assignment');
        }
        this.value.push({giver: member.secret, receiver: memberToAssign.name});
    }

    public delete(member: Member) {
        if (!this.hasGiver(member)) {
            throw new IllegalStateException('Member has no assignment');
        }
        this.value.splice(this.value.findIndex(({giver}) => giver.equals(member.secret)), 1);
    }

    public receiverOf(member: Member): MemberName | undefined {
        return this.value.find(({giver}) => giver.equals(member.secret))?.receiver;
    }

    private hasGiver(member: Member) {
        return this.value.some(({giver}) => giver.equals(member.secret));
    }

}

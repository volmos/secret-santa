import {Member, MemberPrimitives} from "@/context/domain/Member";
import {GameId} from "@/context/domain/GameId";
import {MemberSecret} from "@/context/domain/MemberSecret";
import {Assigment} from "@/context/domain/Assigment";
import {MemberName} from "@/context/domain/MemberName";
import {GameDetails, GameDetailsPrimitives} from "@/context/domain/GameDetails";
import {shuffleArray} from "@/lib/arrayUtil";
import {AggregateRoot} from "@/lib/ddd/AggregateRoot";
import {NewMemberEvent} from "@/context/domain/event/NewMemberEvent";
import {GameResolvedEvent} from "@/context/domain/event/GameResolvedEvent";
import {MemberUpdatedEvent} from "@/context/domain/event/MemberUpdatedEvent";
import {MemberRemovedEvent} from "@/context/domain/event/MemberRemovedEvent";
import {GameDetailsUpdatedEvent} from "@/context/domain/event/GameDetailsUpdatedEvent";
import {WishesUpdatedEvent} from "@/context/domain/event/WishesUpdatedEvent";
import {MemberAlreadyExistsException} from "@/context/domain/exception/MemberAlreadyExistsException";
import {MemberNotFoundException} from "@/context/domain/exception/MemberNotFoundException";
import {TooManyMembersToAvoidException} from "@/context/domain/exception/TooManyMembersToAvoidException";
import {NoSolutionFoundException} from "@/context/domain/exception/NoSolutionFoundException";
import {NoCircleFoundException} from "@/context/domain/exception/NoCircleFoundException";
import {IllegalStateException} from "@/context/domain/exception/IllegalStateException";
import {MemberAvoidItselfException} from "@/context/domain/exception/MemberAvoidItselfException";
import {VeryFewMembersException} from "@/context/domain/exception/VeryFewMembersException";
import {GameAlreadyResolvedException} from "@/context/domain/exception/GameAlreadyResolvedException";
import {NotOwnerMemberException} from "@/context/domain/exception/NotOwnerMemberException";
import {CannotRemoveOwnerException} from "@/context/domain/exception/CannotRemoveOwnerException";

export interface GamePrimitives {
    id: string;
    ownerName: string;
    members: MemberPrimitives[];
    assigment?: Record<string, string>;
    details?: GameDetailsPrimitives;
}

/** Upper bound for the draw search, so a huge impossible game can never hang the server. */
const MAX_SEARCH_STEPS = 200_000;

export class Game extends AggregateRoot {

    /** Minimum number of members needed to make the draw. */
    public static readonly MIN_MEMBERS = 3;

    private constructor(
        public readonly id: GameId,
        private readonly owner: Member,
        private members: Member[],
        private assigment: Assigment | undefined,
        private details: GameDetails,
    ) {
        super();
    }

    public static create(id: GameId, owner: Member, details: GameDetails = GameDetails.empty()) {
        return new Game(id, owner, [owner], undefined, details);
    }

    public static fromPrimitives(primitives: GamePrimitives) {
        const id = new GameId(primitives.id);
        const members = primitives.members.map(member => Member.fromPrimitives(member));
        const owner = members.find(member => member.hasName(new MemberName(primitives.ownerName)));
        if (!owner) {
            throw new IllegalStateException('Owner not found');
        }
        const assigment = primitives.assigment ? Assigment.fromPrimitives(primitives.assigment) : undefined;
        return new Game(id, owner, members, assigment, GameDetails.fromPrimitives(primitives.details));
    }

    public toPrimitives(): GamePrimitives {
        return {
            id: this.id.toString(),
            ownerName: this.owner.name.toString(),
            members: this.members.map(member => member.toPrimitives()),
            assigment: this.assigment?.toPrimitives(),
            details: this.details.toPrimitives(),
        }
    }

    // ---- Members ------------------------------------------------------------------------------

    public addMember(member: Member) {
        this.ensureNotResolved();
        if (this.members.some(m => m.hasSimilarName(member))) {
            throw new MemberAlreadyExistsException(this.id, member.name);
        }
        this.members.push(member);
        this.addDomainEvent(new NewMemberEvent(this.id, member));
    }

    /** The owner can remove anybody but themselves before the draw (typos, people who won't come…). */
    public removeMember(requesterSecret: MemberSecret, memberName: MemberName) {
        this.ensureOwner(requesterSecret, 'remove members');
        this.ensureNotResolved();
        const member = this.members.find(m => m.hasName(memberName));
        if (!member) {
            throw new MemberNotFoundException(this.id, memberName);
        }
        if (member === this.owner) {
            throw new CannotRemoveOwnerException();
        }
        this.members = this.members.filter(m => m !== member);
        this.members.forEach(m => m.stopAvoiding(memberName));
        this.addDomainEvent(new MemberRemovedEvent(this.id, member.name));
    }

    public isOwnerSecret(secret: MemberSecret) {
        return this.owner.hasSecret(secret);
    }

    /** Public view of the members: never includes secrets, wishes nor the assignment. */
    public getPublicMembers() {
        return this.members.map(member => {
            const {name, membersToAvoid} = member.toPrimitives();
            return {name, membersToAvoid, isOwner: member === this.owner, hasWishes: member.wishes.length > 0};
        });
    }

    public getMemberBySecret(secret: MemberSecret) {
        const member = this.members.find(member => member.hasSecret(secret));
        if (!member) {
            throw new MemberNotFoundException(this.id, secret);
        }
        return member;
    }

    public hasMemberWithSecret(secret: MemberSecret) {
        return this.members.some(member => member.hasSecret(secret));
    }

    // ---- Details and wishes ------------------------------------------------------------------

    public getDetails() {
        return this.details;
    }

    public updateDetails(requesterSecret: MemberSecret, details: GameDetails) {
        this.ensureOwner(requesterSecret, 'edit the game');
        if (this.isResolved() && details.singleCircle !== this.details.singleCircle) {
            // Title, budget and date can still change, but not how the draw was made.
            throw new GameAlreadyResolvedException();
        }
        this.details = details;
        this.addDomainEvent(new GameDetailsUpdatedEvent(this.id));
    }

    /** Wishes can be edited at any time: after the draw it's when they're most useful. */
    public updateWishes(secret: MemberSecret, wishes: string) {
        const member = this.getMemberBySecret(secret);
        member.updateWishes(wishes);
        this.addDomainEvent(new WishesUpdatedEvent(this.id, member.name));
    }

    // ---- Exclusions ---------------------------------------------------------------------------

    /** Maximum number of members someone can avoid while keeping the draw solvable on their side. */
    public maxMembersToAvoid() {
        return Math.max(0, this.members.length - Game.MIN_MEMBERS);
    }

    public updateMembersToAvoid(memberSecret: MemberSecret, membersToAvoid: MemberName[]) {
        this.ensureNotResolved();
        const member = this.getMemberBySecret(memberSecret);
        if (membersToAvoid.length > this.maxMembersToAvoid()) {
            throw new TooManyMembersToAvoidException();
        }
        for (const memberName of membersToAvoid) {
            if (!this.isMember(memberName)) {
                throw new MemberNotFoundException(this.id, memberName);
            }
        }
        if (membersToAvoid.some(memberName => member.hasName(memberName))) {
            throw new MemberAvoidItselfException();
        }
        member.updateMembersToAvoid(membersToAvoid);
        this.addDomainEvent(new MemberUpdatedEvent(this.id, member));
    }

    // ---- Draw -----------------------------------------------------------------------------------

    public resolve() {
        this.ensureNotResolved();
        if (this.members.length < Game.MIN_MEMBERS) {
            throw new VeryFewMembersException();
        }
        const assignment = this.details.singleCircle ? this.drawSingleCircle() : this.drawFree();
        if (!assignment) {
            throw this.details.singleCircle ? new NoCircleFoundException() : new NoSolutionFoundException();
        }
        this.assigment = assignment;
        this.addDomainEvent(new GameResolvedEvent(this.id));
    }

    /** Any valid assignment: everybody gives once, receives once, never to themselves or to someone they avoid. */
    private drawFree(): Assigment | undefined {
        const assignment = Assigment.create();
        const alreadyGifted = new Set<Member>();
        // Shuffle givers too, so the order in which people joined has no influence on the result.
        const givers = this.shuffled(this.members);
        let steps = 0;
        const backtrack = (index: number): boolean => {
            if (index === givers.length) {
                return true;
            }
            const giver = givers[index];
            const candidates = this.shuffled(this.members.filter(candidate =>
                candidate !== giver && !alreadyGifted.has(candidate) && !giver.excludes(candidate)));
            for (const candidate of candidates) {
                if (++steps > MAX_SEARCH_STEPS) {
                    return false;
                }
                assignment.add(giver, candidate);
                alreadyGifted.add(candidate);
                if (backtrack(index + 1)) {
                    return true;
                }
                alreadyGifted.delete(candidate);
                assignment.delete(giver);
            }
            return false;
        };
        return backtrack(0) ? assignment : undefined;
    }

    /**
     * A single chain through everybody (A→B→C→…→A). Besides being fun to unveil one by one,
     * it guarantees nobody exchanges presents with each other.
     */
    private drawSingleCircle(): Assigment | undefined {
        const [start] = this.shuffled(this.members);
        const path = [start];
        const used = new Set([start]);
        let steps = 0;
        const extend = (): boolean => {
            const current = path[path.length - 1];
            if (path.length === this.members.length) {
                return !current.excludes(start);
            }
            const candidates = this.shuffled(this.members.filter(candidate => !used.has(candidate) && !current.excludes(candidate)));
            for (const candidate of candidates) {
                if (++steps > MAX_SEARCH_STEPS) {
                    return false;
                }
                path.push(candidate);
                used.add(candidate);
                if (extend()) {
                    return true;
                }
                path.pop();
                used.delete(candidate);
            }
            return false;
        };
        if (!extend()) {
            return undefined;
        }
        const assignment = Assigment.create();
        path.forEach((giver, i) => assignment.add(giver, path[(i + 1) % path.length]));
        return assignment;
    }

    /** Name of the member that the member with the given secret has to give a present to. */
    public getReceiverFor(secret: MemberSecret): Member | undefined {
        if (!this.assigment) {
            return undefined;
        }
        const receiverName = this.assigment.receiverOf(this.getMemberBySecret(secret));
        return receiverName && this.members.find(m => m.hasName(receiverName));
    }

    public isResolved() {
        return !!this.assigment;
    }

    // ---- Helpers ------------------------------------------------------------------------------

    private ensureNotResolved() {
        if (this.isResolved()) {
            throw new GameAlreadyResolvedException();
        }
    }

    private ensureOwner(secret: MemberSecret, action: string) {
        if (!this.isOwnerSecret(secret)) {
            throw new NotOwnerMemberException(action);
        }
    }

    private isMember(memberName: MemberName) {
        return this.members.some(m => m.hasName(memberName));
    }

    private shuffled<T>(items: T[]) {
        const copy = [...items];
        shuffleArray(copy);
        return copy;
    }

}

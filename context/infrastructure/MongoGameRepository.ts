import {Collection, MongoClient} from "mongodb";
import {GameRepository} from "@/context/domain/GameRepository";
import {Game, GamePrimitives} from "@/context/domain/Game";
import {GameId} from "@/context/domain/GameId";
import {onceIndexed} from "@/context/infrastructure/mongoIndexes";

type GameDocument = GamePrimitives;

export class MongoGameRepository implements GameRepository {

    constructor(private readonly mongoClient: MongoClient) {
    }

    public async insert(game: Game): Promise<void> {
        const {id, ownerName, members, details} = game.toPrimitives();
        await (await this.getCollection()).insertOne({id, ownerName, members, details});
    }

    public async update(game: Game): Promise<void> {
        const {id, ownerName, members, assigment, details} = game.toPrimitives();
        await (await this.getCollection()).updateOne({id}, {$set: {ownerName, members, assigment, details}});
    }

    public async get(id: GameId): Promise<Game | null> {
        const dbGame = await (await this.getCollection()).findOne({id: id.toString()});
        if (!dbGame) {
            return null;
        }
        return Game.fromPrimitives({
            id: dbGame.id,
            ownerName: dbGame.ownerName,
            members: dbGame.members,
            assigment: dbGame.assigment ?? undefined,
            details: dbGame.details ?? undefined,
        });
    }

    private getCollection(): Promise<Collection<GameDocument>> {
        const collection = this.mongoClient.db('secret-santa').collection<GameDocument>('games');
        // Every query is by `id`: without this index each lookup scans the whole collection,
        // and nothing prevented two games with the same id.
        return onceIndexed(collection, () => collection.createIndex({id: 1}, {unique: true, name: 'id_unique'}));
    }

}

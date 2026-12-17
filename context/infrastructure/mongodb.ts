import {MongoClient} from "mongodb";

const options = {appName: "secret-santa"};

/**
 * Returns a shared MongoClient. The client connects lazily on the first operation.
 * In development it is kept in a global so hot reloads don't open new connections.
 */
export function getMongoClient(uri: string): MongoClient {
    if (process.env.NODE_ENV !== "development") {
        return new MongoClient(uri, options);
    }
    const globalWithMongo = globalThis as typeof globalThis & { _mongoClient?: MongoClient };
    globalWithMongo._mongoClient ??= new MongoClient(uri, options);
    return globalWithMongo._mongoClient;
}

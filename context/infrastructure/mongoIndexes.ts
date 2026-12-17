import {Collection, Document} from "mongodb";

const ensured = new Map<string, Promise<void>>();

/**
 * Runs the index creation of a collection only once per process (createIndex is idempotent,
 * but there's no need to pay a round trip on every request).
 *
 * A failure (e.g. existing duplicates preventing a unique index) is logged but never breaks
 * the request: indexes are an optimisation and a safety net, not a requirement to serve the app.
 */
export async function onceIndexed<T extends Document>(collection: Collection<T>, createIndexes: () => Promise<unknown>) {
    const key = `${collection.dbName}.${collection.collectionName}`;
    let promise = ensured.get(key);
    if (!promise) {
        promise = createIndexes().then(() => undefined, e => {
            console.error(`Could not create indexes for ${key}`, e);
        });
        ensured.set(key, promise);
    }
    await promise;
    return collection;
}

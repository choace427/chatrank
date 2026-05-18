/**
 * Creates an iterator that yields batches of items from an array.
 * @param items The array to create batches from
 * @param batchSize The size of each batch
 * @returns An iterator that yields arrays of size batchSize (or smaller for the last batch)
 */
export function* batch<T>(items: T[], batchSize: number): Generator<T[]> {
    if (batchSize <= 0) {
        throw new Error('Batch size must be greater than 0');
    }

    for (let i = 0; i < items.length; i += batchSize) {
        yield items.slice(i, i + batchSize);
    }
}

import Fuse from "fuse.js";

// Fuzzy search for user inputs
export class FuzzySearch {
    _client: Fuse<string> | undefined;

    _init(): void {
        // Lazy initialization
        if (this._client === undefined) {
            this._client = new Fuse<string>([], { includeScore: true });
        }
    }

    set(values: string[]) {
        this._init();
        this._client?.setCollection(values);
    }

    // Returns search results in order of ascending score (highest match first)
    search(value: string, limit?: number): string[] {
        this._init();

        const results = this._client?.search(value, limit ? { limit } : undefined);
        if (results === undefined) {
            return [];
        }

        const sortedResults = results.sort((a, b) => {
            if (a.score === b.score) {
                // Default to shorter result
                return a.item.length - b.item.length;
            }
            return (a.score ?? 1) - (b.score ?? 1);
        });

        return sortedResults.map(r => r.item);
    }
}
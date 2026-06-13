class InMemoryDocument {
    constructor(data) {
        this._id = Date.now().toString();
        this.createdAt = new Date();
        Object.assign(this, data);
    }

    async save() {
        if (!global.inMemoryDb) global.inMemoryDb = [];
        const existingIndex = global.inMemoryDb.findIndex(d => d._id === this._id);
        if (existingIndex >= 0) {
            global.inMemoryDb[existingIndex] = this;
        } else {
            global.inMemoryDb.push(this);
        }
        return this;
    }

    static async find() {
        return (global.inMemoryDb || []).sort((a, b) => b.createdAt - a.createdAt);
    }

    static async findById(id) {
        return (global.inMemoryDb || []).find(d => d._id === id);
    }

    static async findByIdAndUpdate(id, update, options = {}) {
        if (!global.inMemoryDb) global.inMemoryDb = [];
        const index = global.inMemoryDb.findIndex(d => d._id === id);
        if (index === -1) return null;

        const oldDoc = global.inMemoryDb[index];
        // Only update fields that are defined in the update object
        const filteredUpdate = Object.fromEntries(
            Object.entries(update).filter(([_, v]) => v !== undefined)
        );

        const updatedDoc = { ...oldDoc, ...filteredUpdate };

        // Deep merge for portfolio if both exist
        if (filteredUpdate.portfolio && oldDoc.portfolio) {
            updatedDoc.portfolio = { ...oldDoc.portfolio, ...filteredUpdate.portfolio };
        }

        global.inMemoryDb[index] = updatedDoc;
        return options.new !== false ? updatedDoc : oldDoc;
    }
}

module.exports = InMemoryDocument;

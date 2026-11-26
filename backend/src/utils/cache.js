
const cache = new Map();

const setCache = (key, data, duration = 60000) => {
    cache.set(key, {
        data: data,
        expiresAt: Date.now() + duration
    });
};

const getCache = (key) => {
    const item = cache.get(key);

    if (!item) {
        return null;
    }

    if (Date.now() > item.expiresAt) {
        cache.delete(key);
        return null;
    }

    return item.data;
};

const clearCache = (key) => {
    cache.delete(key);
};

module.exports = {
    setCache,
    getCache,
    clearCache
};

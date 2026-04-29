// Centralized cache key definitions — avoids magic strings across the codebase
const CACHE_KEYS = {
    ALL_PRODUCTS: 'products:all',
    PRODUCT_BY_ID: (id) => `products:${id}`,
};

module.exports = CACHE_KEYS;


const CACHE_KEYS = {
    ALL_PRODUCTS: 'products:all',
    PRODUCT_BY_ID: (id) => `products:${id}`,
    PRODUCTS_BY_CAT: (id) => `categories:${id}`,
    ALL_CATEGORIES: 'categories:all',
    CATEGORY_BY_ID: (id) => `categories:${id}`,
};

module.exports = CACHE_KEYS;


const CACHE_KEYS = {
    ALL_PRODUCTS: 'catalog:all',
    PRODUCT_BY_ID: (id) => `catalog:product:${id}`,
    PRODUCTS_BY_CAT: (id) => `catalog:category:${id}`,
    ALL_CATEGORIES: 'categories:all',
    CATEGORY_BY_ID: (id) => `categories:${id}`,
};

module.exports = CACHE_KEYS;


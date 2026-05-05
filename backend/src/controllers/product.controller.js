const productService = require('../services/product.service');

const isValidHttpUrl = (value) => {
    if (value === undefined || value === null || value === '') return true;
    try {
        const parsed = new URL(value);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
};

const getProducts = async (req, res, next) => {
    try {
        const result = await productService.getAllProducts();
        return res.status(200).json({ success: true, source: result.source, time: result.time, count: result.data.length, data: result.data });
    } catch (err) { next(err); }
};

const getProductById = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1)
            return res.status(400).json({ success: false, message: 'Invalid id' });
        const result = await productService.getProductById(id);
        if (!result)
            return res.status(404).json({ success: false, message: 'Product not found' });
        return res.status(200).json({ success: true, source: result.source, data: result.data });
    } catch (err) { next(err); }
};

const getProductsByCategory = async (req, res, next) => {
    try {
        const categoryId = Number(req.params.categoryId);
        if (!Number.isInteger(categoryId) || categoryId < 1)
            return res.status(400).json({ success: false, message: 'Invalid categoryId' });
        const result = await productService.getProductsByCategory(categoryId);
        return res.status(200).json({ success: true, source: result.source, time: result.time, count: result.data.length, data: result.data });
    } catch (err) { next(err); }
};

const createProduct = async (req, res, next) => {
    try {
        const { name, description, image_url, price, stock, category_id } = req.body;
        if (!name || price === undefined)
            return res.status(400).json({ success: false, message: 'Fields "name" and "price" are required' });
        if (isNaN(Number(price)) || Number(price) < 0)
            return res.status(400).json({ success: false, message: '"price" must be a non-negative number' });
        if (!isValidHttpUrl(image_url))
            return res.status(400).json({ success: false, message: '"image_url" must be a valid http/https URL' });
        const product = await productService.createProduct({ name, description, image_url, price, stock, category_id });
        return res.status(201).json({ success: true, data: product });
    } catch (err) { next(err); }
};

const updateProduct = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1)
            return res.status(400).json({ success: false, message: 'Invalid id' });
        const { name, description, image_url, price, stock, category_id } = req.body;
        if (price !== undefined && (isNaN(Number(price)) || Number(price) < 0))
            return res.status(400).json({ success: false, message: '"price" must be a non-negative number' });
        if (!isValidHttpUrl(image_url))
            return res.status(400).json({ success: false, message: '"image_url" must be a valid http/https URL' });
        const product = await productService.updateProduct(id, { name, description, image_url, price, stock, category_id });
        if (!product)
            return res.status(404).json({ success: false, message: 'Product not found' });
        return res.status(200).json({ success: true, data: product });
    } catch (err) { next(err); }
};

const deleteProduct = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1)
            return res.status(400).json({ success: false, message: 'Invalid id' });
        const product = await productService.deleteProduct(id);
        if (!product)
            return res.status(404).json({ success: false, message: 'Product not found' });
        return res.status(200).json({ success: true, message: 'Product deleted successfully', data: product });
    } catch (err) { next(err); }
};

module.exports = { getProducts, getProductById, getProductsByCategory, createProduct, updateProduct, deleteProduct };
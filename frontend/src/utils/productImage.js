/**
 * @param {{ id?: number|string, category_name?: string, image_url?: string }} product
 */
export function getProductImageUrl(product) {
    if (!product) return null
    const url = product.image_url?.trim()
    return url || null
}

/**
 * URLs de ejemplo (Unsplash). Rotan por id de producto dentro de cada categoría.
 * Si el backend envía product.image_url, se usa esa.
 */
const U = (id) =>
    `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`

const POOLS = {
    Computadores: [U('photo-1496181133206-80ce9b88a853'), U('photo-1517336714731-489689fd1ca8'), U('photo-1541807084-5c52b6b95ad4')],
    Periféricos: [U('photo-1587829741301-dc798b83add3'), U('photo-1527814050087-3793815479db'), U('photo-1615663245857-ac93bb7c39e7')],
    Conectividad: [U('photo-1625948515291-69613efd103f'), U('photo-1587825140708-8087d449de32'), U('photo-1558618666-fcd25c85cd64')],
    Monitores: [U('photo-1527443224154-c4a3942d3acf'), U('photo-1616268819690-578f5f1768cc'), U('photo-1593640408182-31c65c8268f5')],
    Electrónica: [U('photo-1498049794561-7790e2283321'), U('photo-1468495240895-94f97ea57e0c'), U('photo-1519389950473-47ba0277781c')],
    Ropa: [U('photo-1521572163474-6864f9cf17ab'), U('photo-1434389677669-e6b7e01037da'), U('photo-1469334031218-e382a71b716b')],
    Hogar: [U('photo-1513506003901-1e6a229e2d15'), U('photo-1556909114-f6e7ad7d3136'), U('photo-1555041469-a586c61ea9bc')],
    default: [U('photo-1607082348824-0a96f2a4b9da'), U('photo-1605901309584-818e25960f8f'), U('photo-1524758631624-e2822e304c36')],
}

/**
 * @param {{ id?: number|string, category_name?: string, image_url?: string }} product
 */
export function getProductImageUrl(product) {
    if (!product) return null
    const url = product.image_url?.trim()
    if (url) return url

    const cat = product.category_name || ''
    const pool = POOLS[cat] ?? POOLS.default
    if (!pool?.length) return null

    const id = Number(product.id)
    const idx = Number.isFinite(id) ? Math.abs(id) % pool.length : 0
    return pool[idx]
}

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

async function request(path) {
  const start = performance.now()
  try {
    const res  = await fetch(BASE + path)
    const data = await res.json()
    const clientMs = Math.round(performance.now() - start)
    return {
      ...data,
      responseTime: data.responseTime ?? clientMs,
    }
  } catch {
    return null
  }
}

export const api = {
  getProducts:          ()   => request('/products'),
  getProductsByCategory:(id) => request(`/products/category/${id}`),
  getProductById:       (id) => request(`/products/${id}`),
  getCategories:        ()   => request('/categories'),
}
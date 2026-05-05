import { create } from 'zustand'
import { api } from '../api/index'
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from '../data/categoryConfig'

const deriveCategoriesFromProducts = (products = []) => {
    const byId = new Map()
    for (const p of products) {
        if (!p?.category_id || !p?.category_name) continue
        if (!byId.has(p.category_id)) {
            byId.set(p.category_id, {
                id: p.category_id,
                name: p.category_name,
                description: '',
            })
        }
    }
    return Array.from(byId.values())
}

const useStore = create((set, get) => ({
    // ── STATE ──────────────────────────────────────
    products: [],
    categories: [],
    activeCategory: null,
    catProducts: [],
    search: '',
    selectedProduct: null,

    // cache metadata
    source: null,
    responseTime: null,
    catSource: null,
    catResponseTime: null,

    loading: false,
    catLoading: false,
    error: null,

    // ── ACTIONS ────────────────────────────────────
    fetchProducts: async () => {
        set({ loading: true, error: null })
        const data = await api.getProducts()
        if (data?.success) {
            const nextState = { products: data.data, source: data.source, responseTime: data.responseTime }
            // If categories are still empty, keep them consistent with API products.
            if (!get().categories.length) {
                const derived = deriveCategoriesFromProducts(data.data)
                if (derived.length) nextState.categories = derived
            }
            set(nextState)
        } else {
            set({ products: MOCK_PRODUCTS, source: 'mock', responseTime: 0 })
        }
        set({ loading: false })
    },

    fetchCategories: async () => {
        const data = await api.getCategories()
        if (data?.success) set({ categories: data.data })
        else {
            const derived = deriveCategoriesFromProducts(get().products)
            set({ categories: derived.length ? derived : MOCK_CATEGORIES })
        }
    },

    fetchByCategory: async (category) => {
        set({ activeCategory: category, catLoading: true, catSource: null, catResponseTime: null })
        const data = await api.getProductsByCategory(category.id)
        if (data?.success) {
            set({ catProducts: data.data, catSource: data.source, catResponseTime: data.responseTime })
        } else {
            const fallback = get().products.filter(p => p.category_id === category.id)
            set({ catProducts: fallback, catSource: 'mock', catResponseTime: 0 })
        }
        set({ catLoading: false })
    },

    clearCategory: () => set({
        activeCategory: null, catProducts: [],
        catSource: null, catResponseTime: null,
    }),

    setSearch: (v) => set({ search: v }),
    setSelectedProduct: (p) => set({ selectedProduct: p }),
    clearSelectedProduct: () => set({ selectedProduct: null }),
}))

export default useStore
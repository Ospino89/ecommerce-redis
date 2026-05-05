import { create } from 'zustand'
import { api } from '../api/index'
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from '../data/categoryConfig'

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
            set({ products: data.data, source: data.source, responseTime: data.responseTime })
        } else {
            set({ products: MOCK_PRODUCTS, source: 'mock', responseTime: 0 })
        }
        set({ loading: false })
    },

    fetchCategories: async () => {
        const data = await api.getCategories()
        if (data?.success) set({ categories: data.data })
        else set({ categories: MOCK_CATEGORIES })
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
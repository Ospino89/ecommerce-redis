import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import useStore from '../store/useStore'
import { getCatConfig } from '../data/categoryConfig'
import ProductGrid from '../components/product/ProductGrid'
import LatencyBadge from '../components/ui/LatencyBadge'
import { SkeletonCategoryChip } from '../components/ui/Skeleton'

const SORT_OPTIONS = [
    { id: 'default', label: 'Relevancia' },
    { id: 'price-asc', label: 'Precio ↑' },
    { id: 'price-desc', label: 'Precio ↓' },
    { id: 'name', label: 'Nombre A-Z' },
]

export default function Catalog() {
    const [sortBy, setSortBy] = useState('default')

    const {
        products, categories, loading,
        activeCategory, catProducts, catLoading,
        catSource, catResponseTime,
        search,
        fetchProducts, fetchCategories,
        fetchByCategory, clearCategory,
    } = useStore(s => ({
        products: s.products,
        categories: s.categories,
        loading: s.loading,
        activeCategory: s.activeCategory,
        catProducts: s.catProducts,
        catLoading: s.catLoading,
        catSource: s.catSource,
        catResponseTime: s.catResponseTime,
        search: s.search,
        fetchProducts: s.fetchProducts,
        fetchCategories: s.fetchCategories,
        fetchByCategory: s.fetchByCategory,
        clearCategory: s.clearCategory,
    }))

    useEffect(() => {
        if (!products.length) fetchProducts()
        if (!categories.length) fetchCategories()
    }, [])

    // Base list
    let display = activeCategory ? [...catProducts] : [...products]

    // Search filter
    if (search) {
        const q = search.toLowerCase()
        display = display.filter(p =>
            p.name.toLowerCase().includes(q) ||
            (p.description || '').toLowerCase().includes(q)
        )
    }

    // Sort
    if (sortBy === 'price-asc') display.sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') display.sort((a, b) => b.price - a.price)
    if (sortBy === 'name') display.sort((a, b) => a.name.localeCompare(b.name))

    const isLoading = loading || catLoading

    return (
        <div className="pb-24 max-w-md mx-auto">

            {/* Category chips */}
            <div className="sticky top-[60px] z-30 bg-white border-b border-gray-100">
                <div className="flex gap-2 px-4 py-2.5 overflow-x-auto scrollbar-hide">
                    {/* All chip */}
                    <button
                        onClick={clearCategory}
                        className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold
              border transition-all
              ${!activeCategory
                                ? 'bg-brand-500 text-white border-brand-500'
                                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}`}
                    >
                        Todo
                    </button>

                    {loading
                        ? Array(3).fill(0).map((_, i) => <SkeletonCategoryChip key={i} />)
                        : categories.map(cat => {
                            const cfg = getCatConfig(cat.name)
                            const active = activeCategory?.id === cat.id
                            return (
                                <button
                                    key={cat.id}
                                    onClick={() => active ? clearCategory() : fetchByCategory(cat)}
                                    className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5
                      rounded-full text-xs font-bold border transition-all
                      ${active
                                            ? 'text-white border-transparent'
                                            : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}`}
                                    style={active ? { background: cfg.accent, borderColor: cfg.accent } : {}}
                                >
                                    <span>{cfg.emoji}</span>
                                    <span>{cat.name}</span>
                                </button>
                            )
                        })
                    }
                </div>

                {/* Sort chips */}
                <div className="flex gap-2 px-4 pb-2.5 overflow-x-auto scrollbar-hide">
                    {SORT_OPTIONS.map(s => (
                        <button
                            key={s.id}
                            onClick={() => setSortBy(s.id)}
                            className={`flex-shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold
                border transition-all
                ${sortBy === s.id
                                    ? 'bg-gray-900 text-white border-gray-900'
                                    : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}`}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Latency badge — solo cuando hay categoría activa */}
            {activeCategory && (
                <LatencyBadge source={catSource} responseTime={catResponseTime} />
            )}

            {/* Result count */}
            <div className="px-4 py-2 text-xs text-gray-400 font-medium">
                {isLoading
                    ? 'Cargando...'
                    : `${display.length} producto${display.length !== 1 ? 's' : ''}${activeCategory ? ` en ${activeCategory.name}` : ''}`
                }
            </div>

            {/* Grid */}
            <div className="px-4">
                <ProductGrid products={display} loading={isLoading} />
            </div>
        </div>
    )
}
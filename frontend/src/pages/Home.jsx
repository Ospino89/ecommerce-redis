import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import useStore from '../store/useStore'
import { getCatConfig } from '../data/categoryConfig'
import ProductGrid from '../components/product/ProductGrid'

export default function Home() {
    const navigate = useNavigate()
    const {
        products, categories, loading,
        fetchProducts, fetchCategories,
        fetchByCategory,
    } = useStore(s => ({
        products: s.products,
        categories: s.categories,
        loading: s.loading,
        fetchProducts: s.fetchProducts,
        fetchCategories: s.fetchCategories,
        fetchByCategory: s.fetchByCategory,
    }))

    useEffect(() => {
        if (!products.length) fetchProducts()
        if (!categories.length) fetchCategories()
    }, [])

    const handleCategory = (cat) => {
        fetchByCategory(cat)
        navigate('/catalog')
    }

    return (
        <div className="pb-24 max-w-md mx-auto">
            {/* Categories */}
            <section className="px-4 pt-4 pb-2">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-bold text-gray-800">Categorías</h2>
                    <button
                        className="text-xs font-semibold text-brand-500"
                        onClick={() => navigate('/catalog')}
                    >
                        Ver todas →
                    </button>
                </div>

                <div className="grid grid-cols-4 gap-2">
                    {categories.map((cat, i) => {
                        const cfg = getCatConfig(cat.name)
                        return (
                            <motion.button
                                key={cat.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.06 }}
                                whileTap={{ scale: 0.93 }}
                                onClick={() => handleCategory(cat)}
                                className="flex flex-col items-center gap-1 p-2 rounded-xl border
                           border-gray-100 transition-shadow hover:shadow-md"
                                style={{ background: cfg.bg }}
                            >
                                <span className="text-2xl">{cfg.emoji}</span>
                                <span className="text-[9px] font-semibold text-gray-600 text-center leading-tight">
                                    {cat.name}
                                </span>
                            </motion.button>
                        )
                    })}
                </div>
            </section>

            {/* Products */}
            <section className="px-4 pt-3">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-bold text-gray-800">Recomendados</h2>
                    <span className="text-xs text-gray-400">{products.length} productos</span>
                </div>
                <ProductGrid products={products} loading={loading} skeletonCount={4} />
            </section>
        </div>
    )
}
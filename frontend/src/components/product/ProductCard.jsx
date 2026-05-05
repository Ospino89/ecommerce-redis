import { motion } from 'framer-motion'
import { getCatConfig } from '../../data/categoryConfig'
import useStore from '../../store/useStore'
import ProductMedia from './ProductMedia'

export default function ProductCard({ product, index = 0 }) {
    const setSelectedProduct = useStore(s => s.setSelectedProduct)
    const cfg = getCatConfig(product.category_name)

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3, ease: 'easeOut' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSelectedProduct(product)}
            className="bg-white rounded-2xl overflow-hidden border border-gray-100
                 cursor-pointer shadow-sm hover:shadow-md transition-shadow"
        >
            <div className="h-36 relative">
                <ProductMedia product={product} className="h-full w-full" />

                {product.stock === 0 && (
                    <span className="absolute top-2 right-2 z-10 bg-gray-500 text-white
                           text-[9px] font-bold px-2 py-0.5 rounded-full">
                        Agotado
                    </span>
                )}
                {product.stock > 0 && product.stock < 10 && (
                    <span className="absolute top-2 right-2 z-10 bg-orange-500 text-white
                           text-[9px] font-bold px-2 py-0.5 rounded-full">
                        ¡Últimas!
                    </span>
                )}
            </div>

            {/* Info */}
            <div className="p-3">
                <p className="text-[10px] font-medium mb-0.5" style={{ color: cfg.accent }}>
                    {product.category_name}
                </p>
                <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 leading-tight mb-2">
                    {product.name}
                </h3>
                <p className="text-base font-bold" style={{ color: cfg.accent }}>
                    ${Number(product.price).toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                </p>
            </div>
        </motion.div>
    )
}
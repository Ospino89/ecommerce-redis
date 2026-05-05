import { motion, AnimatePresence } from 'framer-motion'
import { getCatConfig } from '../../data/categoryConfig'
import useStore from '../../store/useStore'
import ProductMedia from './ProductMedia'

export default function ProductModal() {
    const { selectedProduct, clearSelectedProduct } = useStore(s => ({
        selectedProduct: s.selectedProduct,
        clearSelectedProduct: s.clearSelectedProduct,
    }))

    return (
        <AnimatePresence>
            {selectedProduct && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={clearSelectedProduct}
                        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
                    />

                    {/* Sheet */}
                    <motion.div
                        key="sheet"
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto
                       bg-white rounded-t-3xl overflow-hidden shadow-2xl"
                    >
                        <ModalContent
                            product={selectedProduct}
                            onClose={clearSelectedProduct}
                        />
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}

function ModalContent({ product, onClose }) {
    const cfg = getCatConfig(product.category_name)

    return (
        <>
            {/* Image */}
            <div className="h-56 relative">
                <ProductMedia
                    product={product}
                    className="h-full w-full"
                    fallbackEmojiClassName="text-8xl"
                />
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/80
                     flex items-center justify-center text-gray-500 text-sm
                     hover:bg-white transition-colors shadow-sm"
                    aria-label="Cerrar"
                >
                    ✕
                </button>
                {/* Handle bar */}
                <div className="absolute top-2 left-1/2 z-10 -translate-x-1/2
                        w-10 h-1 bg-white/40 rounded-full" />
            </div>

            {/* Content */}
            <div className="p-5 pb-8">
                <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-full inline-block mb-3"
                    style={{ background: cfg.bg, color: cfg.accent }}
                >
                    {product.category_name}
                </span>

                <h2 className="text-xl font-bold text-gray-900 leading-tight mb-1">
                    {product.name}
                </h2>

                {product.description && (
                    <p className="text-sm text-gray-400 mb-4 leading-relaxed">
                        {product.description}
                    </p>
                )}

                <p className="text-3xl font-extrabold mb-5" style={{ color: cfg.accent }}>
                    ${Number(product.price).toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                </p>

                <div className="border-t border-gray-100 pt-4 space-y-3">
                    <Row label="Categoría" value={product.category_name} />
                    <Row
                        label="Stock"
                        value={
                            product.stock === 0
                                ? 'Agotado'
                                : product.stock < 10
                                    ? `${product.stock} unidades (¡Últimas!)`
                                    : `${product.stock} unidades`
                        }
                        valueColor={
                            product.stock === 0
                                ? 'text-red-500'
                                : product.stock < 10
                                    ? 'text-orange-500'
                                    : 'text-green-600'
                        }
                    />
                </div>
            </div>
        </>
    )
}

function Row({ label, value, valueColor = 'text-gray-800' }) {
    return (
        <div className="flex justify-between items-center">
            <span className="text-sm text-gray-400">{label}</span>
            <span className={`text-sm font-semibold ${valueColor}`}>{value}</span>
        </div>
    )
}
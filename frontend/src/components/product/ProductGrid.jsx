import ProductCard from './ProductCard'
import { SkeletonCard } from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'

export default function ProductGrid({ products, loading, skeletonCount = 6 }) {
    if (loading) {
        return (
            <div className="grid grid-cols-2 gap-3">
                {Array(skeletonCount).fill(0).map((_, i) => <SkeletonCard key={i} />)}
            </div>
        )
    }

    if (!products.length) {
        return (
            <EmptyState
                icon="📭"
                title="Sin productos"
                subtitle="No hay productos para mostrar"
            />
        )
    }

    return (
        <div className="grid grid-cols-2 gap-3">
            {products.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
            ))}
        </div>
    )
}
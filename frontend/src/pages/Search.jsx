import { useEffect } from 'react'
import useStore from '../store/useStore'
import { useDebounce } from '../hooks/useDebounce'
import ProductGrid from '../components/product/ProductGrid'
import EmptyState from '../components/ui/EmptyState'

export default function Search() {
    const { products, loading, search, fetchProducts } = useStore(s => ({
        products: s.products,
        loading: s.loading,
        search: s.search,
        fetchProducts: s.fetchProducts,
    }))

    const debouncedSearch = useDebounce(search, 250)

    useEffect(() => {
        if (!products.length) fetchProducts()
    }, [])

    if (!debouncedSearch) {
        return (
            <div className="max-w-md mx-auto pb-24">
                <EmptyState
                    icon="🔍"
                    title="Busca un producto"
                    subtitle="Escribe en la barra de búsqueda"
                />
            </div>
        )
    }

    const results = products.filter(p =>
        p.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        (p.description || '').toLowerCase().includes(debouncedSearch.toLowerCase())
    )

    return (
        <div className="max-w-md mx-auto px-4 pt-3 pb-24">
            <p className="text-xs text-gray-400 font-medium mb-3">
                {loading
                    ? 'Buscando...'
                    : `${results.length} resultado${results.length !== 1 ? 's' : ''} para "${debouncedSearch}"`
                }
            </p>
            {results.length === 0 && !loading
                ? <EmptyState icon="😕" title="Sin resultados" subtitle="Intenta con otro término" />
                : <ProductGrid products={results} loading={loading} />
            }
        </div>
    )
}
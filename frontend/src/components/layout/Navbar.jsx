import useStore from '../../store/useStore'

export default function Navbar() {
    const { search, setSearch } = useStore()

    return (
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
            <div className="flex items-center gap-3 px-4 py-3 max-w-md mx-auto">
                {/* Logo */}
                <div className="flex items-center gap-1 flex-shrink-0">
                    <span className="text-xl leading-none">⚡</span>
                    <span className="text-xl font-extrabold text-brand-500 tracking-tight leading-none">
                        fast
                    </span>
                </div>

                {/* Search */}
                <div className="flex-1 flex items-center bg-gray-100 rounded-full px-3 py-2 gap-2">
                    <span className="text-gray-400 text-sm">🔍</span>
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Buscar productos..."
                        className="bg-transparent flex-1 text-sm outline-none text-gray-800
                       placeholder-gray-400 min-w-0"
                    />
                    {search && (
                        <button
                            onClick={() => setSearch('')}
                            className="text-gray-400 hover:text-gray-600 text-xs transition-colors"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>
        </header>
    )
}
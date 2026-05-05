import { useLocation, useNavigate } from 'react-router-dom'

const TABS = [
    { path: '/', icon: '🏠', label: 'Home' },
    { path: '/search', icon: '🔍', label: 'Buscar' },
    { path: '/catalog', icon: '📦', label: 'Catálogo' },
]

export default function BottomNav() {
    const { pathname } = useLocation()
    const navigate = useNavigate()

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur
                    border-t border-gray-100 safe-area-inset-bottom">
            <div className="flex max-w-md mx-auto">
                {TABS.map(t => {
                    const active = pathname === t.path
                    return (
                        <button
                            key={t.path}
                            onClick={() => navigate(t.path)}
                            className={`flex-1 flex flex-col items-center py-2 gap-0.5 transition-all
                ${active ? 'text-brand-500' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            <span className={`text-xl transition-transform ${active ? 'scale-110' : ''}`}>
                                {t.icon}
                            </span>
                            <span className={`text-[10px] font-semibold ${active ? 'text-brand-500' : ''}`}>
                                {t.label}
                            </span>
                        </button>
                    )
                })}
            </div>
        </nav>
    )
}
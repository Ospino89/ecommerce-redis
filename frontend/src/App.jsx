import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/layout/Navbar'
import BottomNav from './components/layout/BottomNav'
import ProductModal from './components/product/ProductModal'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import Search from './pages/Search'
import useStore from './store/useStore'
import { useEffect } from 'react'

const pageVariants = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } },
    exit: { opacity: 0, y: -8, transition: { duration: 0.15 } },
}

function AnimatedPage({ children }) {
    return (
        <motion.div
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
        >
            {children}
        </motion.div>
    )
}

export default function App() {
    const location = useLocation()
    const { search, setSearch } = useStore(s => ({ search: s.search, setSearch: s.setSearch }))

    // Auto-navigate to search when typing
    useEffect(() => {
        if (search && location.pathname !== '/search') {
            window.history.pushState({}, '', '/search')
        }
    }, [search])

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <main>
                <AnimatePresence mode="wait">
                    <Routes location={location} key={location.pathname}>
                        <Route path="/" element={<AnimatedPage><Home /></AnimatedPage>} />
                        <Route path="/catalog" element={<AnimatedPage><Catalog /></AnimatedPage>} />
                        <Route path="/search" element={<AnimatedPage><Search /></AnimatedPage>} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </AnimatePresence>
            </main>

            <BottomNav />
            <ProductModal />
        </div>
    )
}
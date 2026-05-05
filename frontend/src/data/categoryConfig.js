export const CATEGORY_CONFIG = {
    'Computadores': {
        emoji: '💻',
        bg: '#FFF0F0',
        accent: '#E24B4A',
        gradient: 'linear-gradient(135deg,#FFF0F0,#FFE4E4)',
    },
    'Periféricos': {
        emoji: '⌨️',
        bg: '#FFFBEB',
        accent: '#D97706',
        gradient: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)',
    },
    'Conectividad': {
        emoji: '🔌',
        bg: '#EFF6FF',
        accent: '#2563EB',
        gradient: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)',
    },
    'Monitores': {
        emoji: '🖥️',
        bg: '#F0FDF4',
        accent: '#16A34A',
        gradient: 'linear-gradient(135deg,#F0FDF4,#DCFCE7)',
    },
    default: {
        emoji: '📦',
        bg: '#F5F3FF',
        accent: '#7C3AED',
        gradient: 'linear-gradient(135deg,#F5F3FF,#EDE9FE)',
    },
}

export const getCatConfig = (name) =>
    CATEGORY_CONFIG[name] ?? CATEGORY_CONFIG.default

// Mock fallback
export const MOCK_CATEGORIES = [
    { id: 1, name: 'Computadores', description: 'Laptops, desktops y accesorios' },
    { id: 2, name: 'Periféricos', description: 'Teclados, ratones y más' },
    { id: 3, name: 'Conectividad', description: 'Hubs, cables y adaptadores' },
]

export const MOCK_PRODUCTS = [
    { id: 1, name: 'Laptop Pro 15', description: 'High-performance laptop', price: 1299.99, stock: 10, category_id: 1, category_name: 'Computadores' },
    { id: 2, name: 'Mechanical Keyboard', description: 'RGB tenkeyless keyboard', price: 89.99, stock: 50, category_id: 2, category_name: 'Periféricos' },
    { id: 3, name: 'USB-C Hub 7-in-1', description: 'Multiport adapter', price: 39.99, stock: 120, category_id: 3, category_name: 'Conectividad' },
    { id: 4, name: 'Monitor 4K 27"', description: 'IPS panel 144Hz', price: 499.99, stock: 15, category_id: 2, category_name: 'Periféricos' },
    { id: 5, name: 'Mouse Inalámbrico', description: 'Ergonómico 2.4GHz', price: 29.99, stock: 80, category_id: 2, category_name: 'Periféricos' },
]
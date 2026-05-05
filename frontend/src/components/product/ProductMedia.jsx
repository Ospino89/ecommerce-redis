import { useState } from 'react'
import { getCatConfig } from '../../data/categoryConfig'
import { getProductImageUrl } from '../../utils/productImage'

/**
 * Foto del producto con fallback al bloque de color + emoji si falla la carga.
 */
export default function ProductMedia({
    product,
    className = '',
    imgClassName = 'object-cover object-center',
    fallbackEmojiClassName = 'text-5xl',
}) {
    const [broken, setBroken] = useState(false)
    const cfg = getCatConfig(product.category_name)
    const src = getProductImageUrl(product)

    if (broken || !src) {
        return (
            <div
                className={`flex items-center justify-center ${className}`}
                style={{ background: cfg.gradient }}
            >
                <span className={`select-none ${fallbackEmojiClassName}`} aria-hidden>
                    {cfg.emoji}
                </span>
            </div>
        )
    }

    return (
        <div className={`relative overflow-hidden bg-gray-100 ${className}`}>
            <img
                src={src}
                alt={product.name || ''}
                className={`w-full h-full ${imgClassName}`}
                loading="lazy"
                decoding="async"
                onError={() => setBroken(true)}
            />
        </div>
    )
}

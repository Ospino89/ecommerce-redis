export function SkeletonCard() {
    return (
        <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
            <div className="h-36 bg-gray-100" />
            <div className="p-3 space-y-2">
                <div className="h-2.5 bg-gray-100 rounded-full w-1/3" />
                <div className="h-3 bg-gray-100 rounded-full w-3/4" />
                <div className="h-3 bg-gray-100 rounded-full w-1/2" />
                <div className="h-5 bg-gray-100 rounded-full w-1/3 mt-1" />
            </div>
        </div>
    )
}

export function SkeletonCategoryChip() {
    return <div className="h-8 w-24 bg-gray-100 rounded-full animate-pulse flex-shrink-0" />
}
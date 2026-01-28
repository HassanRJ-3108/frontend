'use client';

interface FilterBarProps {
    currentFilter: string;
    currentSort: string;
    onFilterChange: (filter: string) => void;
    onSortChange: (sort: string) => void;
}

export default function FilterBar({
    currentFilter,
    currentSort,
    onFilterChange,
    onSortChange,
}: FilterBarProps) {
    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">Filter:</span>
                    <div className="flex gap-2">
                        {['all', 'pending', 'completed'].map((filter) => (
                            <button
                                key={filter}
                                onClick={() => onFilterChange(filter)}
                                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${currentFilter === filter
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                {filter.charAt(0).toUpperCase() + filter.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">Sort by:</span>
                    <select
                        value={currentSort}
                        onChange={(e) => onSortChange(e.target.value)}
                        className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="created">Created Date</option>
                        <option value="title">Title</option>
                        <option value="updated">Updated Date</option>
                    </select>
                </div>
            </div>
        </div>
    );
}

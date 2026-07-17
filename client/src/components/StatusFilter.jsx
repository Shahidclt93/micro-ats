import React from 'react';

const StatusFilter = ({ currentFilter, onFilterChange, totalCount, filteredCount }) => {
  const statuses = ['all', 'Applied', 'Technical Round', 'Offered', 'Rejected'];

  return (
    <div className="flex flex-wrap items-center gap-3 bg-gray-100 px-4 py-2 rounded-full mb-5 border border-gray-200">
      <span className="text-sm font-medium text-gray-600">
        <i className="fas fa-filter mr-2"></i>Status:
      </span>
      <div className="flex gap-1 bg-white rounded-full p-0.5 border border-gray-200">
        {statuses.map(status => (
          <button
            key={status}
            onClick={() => onFilterChange(status)}
            className={`px-3 py-1 text-xs rounded-full transition ${
              currentFilter === status
                ? 'bg-blue-600 text-white shadow'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {status === 'all' ? 'All' : status}
          </button>
        ))}
      </div>
      <span className="ml-auto text-xs text-gray-500">
        <i className="fas fa-list-ul mr-1"></i>
        {filteredCount} / {totalCount} interviews
      </span>
    </div>
  );
};

export default StatusFilter;
import React from 'react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { updateInterviewStatus } from '../store/thunks/interviewThunks';

const SlotCell = ({ slot, timeDisplay, startTime, endTime, isFirstRow }) => {
  const dispatch = useAppDispatch();

  if (!slot) {
    return null;
  }

  const statusColors = {
    'Applied': 'bg-blue-100 text-blue-800 border-blue-300',
    'Technical Round': 'bg-indigo-100 text-indigo-800 border-indigo-300',
    'Offered': 'bg-emerald-100 text-emerald-800 border-emerald-300',
    'Rejected': 'bg-red-100 text-red-800 border-red-300'
  };

  const statusColor = statusColors[slot.status] || 'bg-gray-100 text-gray-800 border-gray-300';

  const handleStatusUpdate = (status) => {
    dispatch(updateInterviewStatus({ slotId: slot.id, status }));
  };

  // Format time range
  const formatTime = (date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const minutesStr = minutes < 10 ? '0' + minutes : minutes;
    return `${hours}:${minutesStr} ${ampm}`;
  };

  const timeRange = startTime && endTime 
    ? `${formatTime(startTime)} - ${formatTime(endTime)}`
    : '';

  return (
    <div className={`grid grid-cols-[120px_1fr] border-b border-gray-100 ${isFirstRow ? '' : ''}`}>
      {/* Time Column */}
      <div className="p-2 text-xs font-medium text-gray-600 border-r border-gray-100 flex items-center justify-center bg-white">
        {isFirstRow ? timeRange : ''}
      </div>
      
      {/* Interview Details Column */}
      <div className={`p-3 ${statusColor} border-4 `}>
        <div className="flex flex-col md:flex-row md:items-center gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-gray-800">
                {slot.candidateName}
              </span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${statusColor}`}>
                {slot.status}
              </span>
            </div>
            <div className="text-xs text-gray-600 mt-1 space-y-0.5">
              <div>
                <i className="fas fa-envelope text-[0.5rem] mr-1 opacity-70"></i>
                {slot.candidateEmail}
              </div>
              {slot.candidatePhone && (
                <div>
                  <i className="fas fa-phone text-[0.5rem] mr-1 opacity-70"></i>
                  {slot.candidatePhone}
                </div>
              )}
              {slot.candidatePosition && (
                <div>
                  <i className="fas fa-briefcase text-[0.5rem] mr-1 opacity-70"></i>
                  {slot.candidatePosition}
                </div>
              )}
            </div>
          </div>
          
          {/* Status Buttons */}
          <div className="flex flex-wrap gap-1 md:ml-auto">
            <button
              onClick={() => handleStatusUpdate('Applied')}
              className={`text-sm shadow font-semibold px-2 py-1 rounded-full transition ${
                slot.status === 'Applied' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-blue-100 hover:bg-blue-200 text-blue-800'
              }`}
            >
              Applied
            </button>
            <button
              onClick={() => handleStatusUpdate('Technical Round')}
              className={`text-sm shadow font-semibold px-2 py-1 rounded-full transition ${
                slot.status === 'Technical Round' 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-indigo-100 hover:bg-indigo-200 text-indigo-800'
              }`}
            >
              Tech Round
            </button>
            <button
              onClick={() => handleStatusUpdate('Offered')}
              className={`text-sm shadow font-semibold px-2 py-1 rounded-full transition ${
                slot.status === 'Offered' 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
              }`}
            >
              Offered
            </button>
            <button
              onClick={() => handleStatusUpdate('Rejected')}
              className={`text-sm shadow font-semibold px-2 py-1 rounded-full transition ${
                slot.status === 'Rejected' 
                  ? 'bg-red-600 text-white' 
                  : 'bg-red-100 hover:bg-red-200 text-red-800'
              }`}
            >
              Rejected
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlotCell;
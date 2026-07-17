import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { fetchSlots } from '../store/thunks/interviewThunks';
import { setSelectedInterviewer, setSelectedCandidate } from '../store/slices/interviewSlice';
import { setStatusFilter } from '../store/slices/slotSlice';
import ScheduleForm from './ScheduleForm';
import CalendarGrid from './CalendarGrid';
import StatusFilter from './StatusFilter';
import Toast from './Toast';

const Dashboard = ({ interviewers, candidates }) => {
  const dispatch = useAppDispatch();
  const { selectedInterviewer, selectedCandidate } = useAppSelector((state) => state.interview);
  const { items: slots, statusFilter, loading } = useAppSelector((state) => state.slots);
  const { toast } = useAppSelector((state) => state.ui);

  // Set default interviewer if not set
  useEffect(() => {
    if (interviewers.length > 0 && !selectedInterviewer) {
      dispatch(setSelectedInterviewer(interviewers[0].id));
    }
    if (candidates.length > 0 && !selectedCandidate) {
      dispatch(setSelectedCandidate(candidates[0].id));
    }
  }, [interviewers, candidates, selectedInterviewer, selectedCandidate, dispatch]);

  // Fetch slots when interviewer changes
  useEffect(() => {
    if (selectedInterviewer) {
      dispatch(fetchSlots(selectedInterviewer));
    }
  }, [selectedInterviewer, dispatch]);

  const filteredSlots = slots.filter(slot => {
    if (statusFilter === 'all') return true;
    return slot.status === statusFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="bg-white rounded-3xl shadow-xl p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <i className="fas fa-calendar-check text-blue-600"></i>
            Micro-ATS : Smart Interview Scheduler
          </h1>
          
        </div>

        {/* Schedule Form */}
        <ScheduleForm
          interviewers={interviewers}
          candidates={candidates}
          selectedInterviewer={selectedInterviewer}
          selectedCandidate={selectedCandidate}
          onInterviewerChange={(id) => dispatch(setSelectedInterviewer(id))}
          onCandidateChange={(id) => dispatch(setSelectedCandidate(id))}
          loading={loading}
        />

        {/* Status Filter */}
        <StatusFilter
          currentFilter={statusFilter}
          onFilterChange={(filter) => dispatch(setStatusFilter(filter))}
          totalCount={slots.length}
          filteredCount={filteredSlots.length}
        />

        {/* Calendar Grid */}
        <CalendarGrid
          slots={filteredSlots}
          loading={loading}
        />
        
      </div>

      {/* Toast */}
      {toast.visible && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
};

export default Dashboard;
import React from "react";
import { useAppDispatch, useAppSelector } from "../hooks/useAppDispatch";
import { scheduleInterview } from "../store/thunks/interviewThunks";
import { setSelectedDate, setSelectedHour } from "../store/slices/uiSlice";
import { showToast } from "../store/slices/uiSlice";

const ScheduleForm = ({
  interviewers,
  candidates,
  selectedInterviewer,
  selectedCandidate,
  onInterviewerChange,
  onCandidateChange,
  loading,
}) => {
  const dispatch = useAppDispatch();
  const { selectedDate, selectedHour } = useAppSelector((state) => state.ui);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedCandidate || !selectedDate || !selectedHour) {
      dispatch(
        showToast({
          message: "Please fill all fields",
          type: "error",
        }),
      );
      return;
    }

    const [hourStr, minuteStr] = selectedHour.split(":");
    const startLocal = new Date(`${selectedDate}T${hourStr}:${minuteStr}:00`);

    if (isNaN(startLocal.getTime())) {
      dispatch(
        showToast({
          message: "Invalid date/time",
          type: "error",
        }),
      );
      return;
    }

    // Convert to UTC - backend will automatically add 2 hours
    const startUtc = startLocal.toISOString();

    await dispatch(
      scheduleInterview({
        candidateId: selectedCandidate,
        interviewerId: selectedInterviewer,
        startUtc,
      }),
    );
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gray-50 p-4 rounded-2xl border border-gray-200 mb-6"
    >
      <div className="flex flex-wrap items-end gap-4">
        {/* Interviewer Select */}
        <div className="flex-1 min-w-[140px]">
          <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
            <i className="fas fa-user-tie mr-1"></i> Interviewer
          </label>
          <select
            value={selectedInterviewer || ""}
            onChange={(e) => onInterviewerChange(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-300 outline-none"
          >
            {interviewers.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </div>

        {/* Candidate Select */}
        <div className="flex-1 min-w-[140px]">
          <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
            <i className="fas fa-user mr-1"></i> Candidate
          </label>
          <select
            value={selectedCandidate || ""}
            onChange={(e) => onCandidateChange(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-300 outline-none"
            required
          >
            <option value="">Select candidate</option>
            {candidates.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Date Input */}

        <div className="flex-1 min-w-[130px]">
          <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
            <i className="fas fa-calendar-day mr-1"></i> Date
          </label>
          <input
            type="date"
            min={today}
            value={selectedDate}
            onChange={(e) => dispatch(setSelectedDate(e.target.value))}
            className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-300 outline-none"
            required
          />
        </div>

        {/* Time Input */}

        <div className="flex-1 min-w-[120px]">
          <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
            <i className="fas fa-clock mr-1"></i> Start Time
          </label>
           <p className="text-[0.6rem] text-gray-400  ml-[5px] absolute">
            8:00 AM to 11:00 PM 
          </p>
          <input
            type="time"
            value={selectedHour}
            onChange={(e) => dispatch(setSelectedHour(e.target.value))}
            className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-300 outline-none"
            step="3600"
            required
          />
          <p className="text-[0.6rem] text-gray-400 mt-[1px] absolute">
            <i className="fas fa-info-circle mr-1"></i>
            Interview duration: 2 hours
          </p>
         
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-950 hover:bg-blue-900 text-white font-semibold px-6 py-2.5 rounded-md flex items-center gap-2 transition shadow-md shadow-blue-200 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <i className="fas fa-spinner fa-spin"></i>
          ) : (
            <i className="fas fa-plus-circle"></i>
          )}
          {loading ? "Booking..." : "Schedule Interview"}
        </button>
      </div>
    </form>
  );
};

export default ScheduleForm;

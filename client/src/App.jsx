import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './hooks/useAppDispatch';
import { initializeApp } from './store/thunks/interviewThunks';
import Dashboard from './components/Dashboard';

function App() {
  const dispatch = useAppDispatch();
  const { interviewers, candidates, loading } = useAppSelector((state) => state.interview);

  useEffect(() => {
    dispatch(initializeApp());
  }, [dispatch]);

  if (loading && interviewers.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Micro-ATS...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Dashboard interviewers={interviewers} candidates={candidates} />
    </div>
  );
}

export default App;
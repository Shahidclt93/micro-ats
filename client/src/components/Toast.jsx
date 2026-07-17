import React, { useEffect } from 'react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { hideToast } from '../store/slices/uiSlice';

const Toast = ({ message, type }) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(hideToast());
    }, 3500);

    return () => clearTimeout(timer);
  }, [dispatch]);

  const typeStyles = {
    error: 'bg-red-700',
    success: 'bg-emerald-700',
    info: 'bg-gray-800'
  };

  const icons = {
    error: 'fa-circle-xmark',
    success: 'fa-check-circle',
    info: 'fa-circle-info'
  };

  return (
    <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-full shadow-2xl text-white font-sm flex items-center gap-3 transition-all duration-300 ${typeStyles[type] || typeStyles.info}`}>
      <i className={`fas ${icons[type] || icons.info}`}></i>
      <span>{message}</span>
    </div>
  );
};

export default Toast;
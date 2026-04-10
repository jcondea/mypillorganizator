import React, { useState } from 'react';
import { t } from '../i18n';

interface CalendarGeneratorProps {
  onInitiateGenerate: (startDate: Date) => void;
  isLoading: boolean;
  disabled: boolean;
}

const CalendarGenerator: React.FC<CalendarGeneratorProps> = ({ onInitiateGenerate, isLoading, disabled }) => {
  const now = new Date();
  // Set seconds and milliseconds to 0 for cleaner time input default
  now.setSeconds(0);
  now.setMilliseconds(0);
  
  const todayString = now.toISOString().split('T')[0];
  const nowTimeString = now.toTimeString().slice(0, 5); // HH:MM format

  const [startDate, setStartDate] = useState(todayString);
  const [startTime, setStartTime] = useState(nowTimeString);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (startDate && startTime) {
      const combinedDate = new Date(`${startDate}T${startTime}`);
      onInitiateGenerate(combinedDate);
    }
  };

  return (
    <div className={`w-full mt-8 p-6 border-t-2 border-slate-200 ${disabled ? 'opacity-50' : ''}`}>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">{t('createSchedule')}</h3>
        <p className="text-sm text-slate-600 mb-4">{t('createScheduleDetail')}</p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center gap-4">
            <fieldset disabled={disabled} className="flex flex-col sm:flex-row items-center gap-4 w-full">
                <div className="flex-grow w-full sm:w-auto">
                    <label htmlFor="start-date" className="sr-only">{t('startDate')}</label>
                    <input
                        type="date"
                        id="start-date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                        required
                        min={todayString}
                    />
                </div>
                <div className="flex-grow w-full sm:w-auto">
                    <label htmlFor="start-time" className="sr-only">{t('startTime')}</label>
                    <input
                        type="time"
                        id="start-time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                        required
                    />
                </div>
                <button
                    type="submit"
                    disabled={isLoading || disabled}
                    className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:bg-slate-400 disabled:cursor-not-allowed"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            {t('generating')}
                        </>
                    ) : t('generateSchedule')}
                </button>
            </fieldset>
        </form>
    </div>
  );
};

export default CalendarGenerator;
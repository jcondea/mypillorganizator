import React from 'react';
import { CalendarEvent } from '../types';
import { t, lang } from '../i18n';

interface SchedulePreviewProps {
  events: CalendarEvent[];
  onDownload: () => void;
}

const SchedulePreview: React.FC<SchedulePreviewProps> = ({ events, onDownload }) => {
    if (events.length === 0) {
        return (
            <div className="mt-8 text-center p-8 border border-yellow-300 bg-yellow-50 rounded-lg">
                <h3 className="text-lg font-medium text-yellow-800">{t('noScheduleGenerated')}</h3>
                <p className="mt-1 text-sm text-yellow-700">{t('noScheduleGeneratedDetail')}</p>
            </div>
        );
    }
    
    // FIX: Explicitly type the accumulator for `reduce` to fix downstream type inference.
    // This was causing `dayEvents` to be of type `unknown`.
    const groupedEvents = events.reduce<Record<string, CalendarEvent[]>>((acc, event) => {
        const date = new Date(event.start_time).toLocaleDateString(lang, {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
        if (!acc[date]) {
            acc[date] = [];
        }
        acc[date].push(event);
        return acc;
    }, {});


  return (
    <div className="w-full mt-8 p-6 border-t-2 border-slate-200">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
            <h3 className="text-lg font-semibold text-slate-800">{t('schedulePreview')}</h3>
            <button
                onClick={onDownload}
                className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
                <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                {t('downloadIcs')}
            </button>
        </div>
        
        <div className="max-h-60 overflow-y-auto pr-2 border rounded-md p-4 bg-slate-50">
            {Object.entries(groupedEvents).map(([date, dayEvents]) => (
                <div key={date} className="mb-4">
                    <h4 className="text-sm font-bold text-teal-700 bg-teal-100 p-2 rounded-t-md sticky top-0 capitalize">{date}</h4>
                    <ul className="divide-y divide-slate-200">
                        {/* FIX: With `dayEvents` now correctly typed as an array, `.sort()` is available.
                            Using `.slice()` to create a copy before sorting to follow immutability best practices. */}
                        {dayEvents.slice().sort((a,b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()).map((event, index) => (
                            <li key={index} className="flex items-center justify-between p-2 hover:bg-slate-100">
                                <span className="text-sm text-slate-800">{event.summary.replace(/^(Tomar|Take)\s/, '')}</span>
                                <span className="text-sm font-mono text-slate-600 bg-slate-200 px-2 py-1 rounded">
                                    {new Date(event.start_time).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit', hour12: false })}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    </div>
  );
};

export default SchedulePreview;
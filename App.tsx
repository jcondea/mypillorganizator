import React, { useState, useCallback, useEffect } from 'react';
import { PrescriptionItem, CalendarEvent } from './types';
import { extractPrescriptionData, generateCalendarEvents } from './services/geminiService';
import { fileToBase64, pdfToImageBase64 } from './utils/fileUtils';
import { generateIcsContent, downloadFile } from './utils/calendarUtils';
import FileUploader from './components/FileUploader';
import ResultTable from './components/ResultTable';
import CameraCapture from './components/CameraCapture';
import CalendarGenerator from './components/CalendarGenerator';
import SchedulePreview from './components/SchedulePreview';
import TermsModal from './components/TermsModal';
import ImageCropper from './components/ImageCropper';
import { t, lang } from './i18n';

// Simple Loader Component
const Loader: React.FC<{ message: string }> = ({ message }) => (
    <div className="flex flex-col items-center justify-center p-8 text-center">
        <svg className="animate-spin -ml-1 mr-3 h-10 w-10 text-teal-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-4 text-lg font-medium text-slate-700">{message}</p>
        <p className="text-sm text-slate-500">{t('thisMayTake')}</p>
    </div>
);

// Simple Error Message Component
const ErrorMessage: React.FC<{ message: string; onClear: () => void }> = ({ message, onClear }) => (
    <div className="w-full p-4 text-center bg-red-100 border border-red-400 text-red-700 rounded-lg relative" role="alert">
        <strong className="font-bold">{t('errorTitle')} </strong>
        <span className="block sm:inline">{message}</span>
        <button onClick={onClear} className="ml-4 px-2 py-1 bg-red-200 text-red-800 rounded hover:bg-red-300">{t('retry')}</button>
    </div>
);


const App: React.FC = () => {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [prescriptionData, setPrescriptionData] = useState<PrescriptionItem[] | null>(null);
    const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
    const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[] | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isGeneratingCalendar, setIsGeneratingCalendar] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [showCamera, setShowCamera] = useState<boolean>(false);
    const [showTermsModal, setShowTermsModal] = useState<boolean>(false);
    const [pendingStartDate, setPendingStartDate] = useState<Date | null>(null);
    const [imageToCrop, setImageToCrop] = useState<string | null>(null);

    useEffect(() => {
        document.documentElement.lang = lang;
        document.title = t('appTitle');
    }, []);

    const handleClear = useCallback(() => {
        setImageUrl(null);
        setPrescriptionData(null);
        setSelectedIndices([]);
        setCalendarEvents(null);
        setIsLoading(false);
        setIsGeneratingCalendar(false);
        setError(null);
        setShowCamera(false);
        setShowTermsModal(false);
        setPendingStartDate(null);
        setImageToCrop(null);
    }, []);

    const processFile = useCallback(async (file: File) => {
        setIsLoading(true); // Show loader while converting file
        setError(null);
        setPrescriptionData(null);
        setCalendarEvents(null);
        setImageToCrop(null);
        
        try {
            let base64Image: string;
            if (file.type === "application/pdf") {
                base64Image = await pdfToImageBase64(file);
            } else {
                base64Image = await fileToBase64(file);
            }
            setImageToCrop(base64Image); // Set image for cropper

        } catch (e: any) {
            setError(e.message || t('unknownError'));
        } finally {
            setIsLoading(false); // Hide loader, cropper will appear if successful
        }
    }, []);

    const handleCropComplete = useCallback(async (croppedImageBase64: string) => {
        setImageToCrop(null); // Hide the cropper
        setIsLoading(true); // Show "Analyzing..." loader
        setError(null);
        setPrescriptionData(null);
        setCalendarEvents(null);
        setImageUrl(croppedImageBase64); // This will be used to show the loader message

        try {
            const data = await extractPrescriptionData(croppedImageBase64, lang);
            setPrescriptionData(data);
            setSelectedIndices(data.map((_, index) => index)); // Select all by default

        } catch (e: any) {
            setError(e.message || t('unknownError'));
            setImageUrl(null); // Clear image on error
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handlePhotoTaken = useCallback((photoFile: File) => {
        setShowCamera(false);
        processFile(photoFile);
    }, [processFile]);

    const handleInitiateGenerate = useCallback((startDate: Date) => {
        setPendingStartDate(startDate);
        setShowTermsModal(true);
    }, []);

    const handleGenerateCalendar = useCallback(async () => {
        if (!prescriptionData || !pendingStartDate) return;

        const selectedPrescriptions = prescriptionData.filter((_, index) => selectedIndices.includes(index));
        if (selectedPrescriptions.length === 0) return;


        setShowTermsModal(false);
        setIsGeneratingCalendar(true);
        setCalendarEvents(null);
        setError(null);

        // Request notification permission if not already granted or denied
        if ('Notification' in window && Notification.permission === 'default') {
            await Notification.requestPermission();
        }

        try {
            const events = await generateCalendarEvents(selectedPrescriptions, pendingStartDate, lang);
            setCalendarEvents(events);

             // Show notification on success if permission is granted
             if ('Notification' in window && Notification.permission === 'granted') {
                new Notification(t('scheduleReadyTitle'), {
                    body: t('scheduleReadyBody'),
                    icon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🗓️</text></svg>'
                });
            }

        } catch (e: any) {
            setError(e.message || t('unknownError'));
        } finally {
            setIsGeneratingCalendar(false);
            setPendingStartDate(null);
        }
    }, [prescriptionData, pendingStartDate, selectedIndices]);

    const handleDownloadIcs = useCallback(() => {
        if (!calendarEvents) return;
        const icsContent = generateIcsContent(calendarEvents, t('reminderDescription'));
        downloadFile(icsContent, 'medication_schedule.ics', 'text/calendar');
    }, [calendarEvents]);


    const renderContent = () => {
        if (imageToCrop) {
            return <ImageCropper 
                imageSrc={imageToCrop}
                onCropComplete={handleCropComplete}
                onCancel={handleClear}
            />;
        }
        if (showCamera) {
            return <CameraCapture onPhotoTaken={handlePhotoTaken} onCancel={() => setShowCamera(false)} />;
        }
        if (isLoading) {
            return <Loader message={imageUrl ? t('analyzing') : t('processingFile')} />;
        }
        if (error && !prescriptionData) {
            return <ErrorMessage message={error} onClear={handleClear} />;
        }
        if (prescriptionData) {
            return (
                <div className="w-full">
                    <ResultTable 
                        data={prescriptionData} 
                        selectedIndices={selectedIndices} 
                        onSelectionChange={setSelectedIndices} 
                    />
                    
                    <CalendarGenerator 
                        onInitiateGenerate={handleInitiateGenerate} 
                        isLoading={isGeneratingCalendar} 
                        disabled={selectedIndices.length === 0}
                    />

                    {isGeneratingCalendar && <Loader message={t('generatingSchedule')} />}

                    {error && (<div className="mt-4">
                        <ErrorMessage message={error} onClear={() => {
                            setError(null);
                            setCalendarEvents(null);
                        }} />
                    </div>)}
                    
                    {calendarEvents && (
                        <SchedulePreview events={calendarEvents} onDownload={handleDownloadIcs} />
                    )}
                
                    <div className="mt-8 text-center">
                        <button onClick={handleClear} className="px-6 py-2 bg-teal-600 text-white font-semibold rounded-lg shadow-md hover:bg-teal-700 transition-colors">
                            {t('analyzeAnother')}
                        </button>
                    </div>
                </div>
            );
        }
        return <FileUploader onFileSelect={processFile} onOpenCamera={() => setShowCamera(true)} isLoading={isLoading} />;
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 font-sans text-slate-800">
            <header className="text-center mb-8">
                <h1 className="text-3xl sm:text-5xl font-extrabold text-teal-700">{t('title')}</h1>
                <p className="mt-2 text-md sm:text-lg text-slate-500 max-w-2xl">
                    {t('subtitle')}
                </p>
            </header>

            <main className="w-full max-w-4xl p-4 sm:p-8 bg-white rounded-2xl shadow-xl flex justify-center items-center min-h-[300px]">
                {renderContent()}
            </main>

            {showTermsModal && (
                <TermsModal 
                    onAccept={handleGenerateCalendar}
                    onCancel={() => {
                        setShowTermsModal(false);
                        setPendingStartDate(null);
                    }}
                />
            )}

            <footer className="text-center mt-8 text-sm text-slate-400">
                <p>{t('footerText')}</p>
            </footer>
        </div>
    );
};

export default App;
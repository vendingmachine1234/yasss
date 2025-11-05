
import React, { useState, useRef } from 'react';
import { useTranslation } from '../i18n/i18nContext';
import { ChevronLeftIcon, InformationCircleIcon } from './Icons';

interface GradeItem {
    grade: string;
    price: string;
    imageUrl: string;
}

interface AllGradesViewProps {
    onBack: () => void;
    abacaGrades: GradeItem[];
    pinaGrades: GradeItem[];
    onViewGradeDetails: (fiberType: 'abaca' | 'pina', grade: string, imageUrl: string) => void;
    onUpdateGradeImage: (fiberType: 'abaca' | 'pina', grade: string, file: File) => void;
    isLoadingGrades: boolean; // New prop for skeleton loading
}

// Skeleton Grade Item Component
const SkeletonGradeItem: React.FC = () => {
    return (
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-800 border border-gray-700 shadow-lg animate-pulse">
            {/* Image placeholder */}
            <div className="w-full h-full bg-gray-700"></div>
            {/* Overlay and text placeholders */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
            <div className="absolute bottom-0 left-0 p-3 w-full">
                <div className="h-5 bg-gray-600 rounded w-3/4 mb-1"></div> {/* Grade placeholder */}
                <div className="h-3 bg-gray-700 rounded w-1/2"></div> {/* Price placeholder */}
            </div>
            {/* Info button placeholder */}
            <div className="absolute top-3 right-3 p-1.5 bg-gray-700 rounded-full w-8 h-8"></div>
        </div>
    );
};

const AllGradesView: React.FC<AllGradesViewProps> = ({ onBack, abacaGrades, pinaGrades, onViewGradeDetails, onUpdateGradeImage, isLoadingGrades }) => {
    const { translate } = useTranslation();
    const [activeFiberType, setActiveFiberType] = useState<'abaca' | 'pina'>('abaca');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadingGrade, setUploadingGrade] = useState<{ fiberType: 'abaca' | 'pina', grade: string } | null>(null);

    const handleImageClick = (fiberType: 'abaca' | 'pina', grade: string) => {
        setUploadingGrade({ fiberType, grade });
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && uploadingGrade) {
            try {
                await onUpdateGradeImage(uploadingGrade.fiberType, uploadingGrade.grade, file);
            } catch (error) {
                console.error("Failed to upload image:", error);
                // Optionally show an error message to the user
            } finally {
                setUploadingGrade(null);
                // Clear the file input to allow uploading the same file again
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        }
    };

    const renderGradeGrid = (grades: GradeItem[], fiberType: 'abaca' | 'pina') => (
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 mt-4">
            {isLoadingGrades ? (
                // Render 9 skeleton items while loading
                Array.from({ length: 9 }).map((_, index) => <SkeletonGradeItem key={index} />)
            ) : (
                grades.map((item) => {
                    const isUploading = uploadingGrade?.fiberType === fiberType && uploadingGrade?.grade === item.grade;
                    return (
                        <div
                            key={item.grade}
                            className="relative aspect-square rounded-2xl overflow-hidden group cursor-pointer bg-gray-800 border border-gray-700 hover:border-green-600 transition-all duration-200 shadow-lg" // Added bg, border, hover border, and shadow
                            onClick={() => handleImageClick(fiberType, item.grade)} // Make the whole div clickable
                        >
                            {isUploading ? (
                                <div className="absolute inset-0 flex items-center justify-center bg-gray-700/80 z-30"> {/* Increased z-index for spinner */}
                                    <svg className="animate-spin h-8 w-8 text-green-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                </div>
                            ) : (
                                <img src={item.imageUrl} alt={`${item.grade} Fiber`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                            <div className="absolute bottom-0 left-0 p-3 w-full"> {/* Changed py-3 px-1 to p-3 */}
                                <h3 className="text-xl font-bold text-white leading-tight">{item.grade}</h3> {/* Increased text size, added leading-tight */}
                                <p className="text-sm text-gray-300 mt-0.5">{item.price}</p> {/* Increased text size, added mt-0.5 */}
                            </div>
                            {/* Information button, separate from image click to view details */}
                            <button
                              onClick={(e) => {
                                  e.stopPropagation(); // Prevent triggering image upload
                                  onViewGradeDetails(fiberType, item.grade, item.imageUrl);
                              }}
                              className="absolute top-3 right-3 p-1.5 bg-black/60 rounded-full backdrop-blur-sm text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20" // Adjusted positioning, padding, background, z-index
                              aria-label={translate('common.info')}
                            >
                              <InformationCircleIcon className="w-6 h-6" /> {/* Increased icon size */}
                            </button>
                        </div>
                    );
                })
            )}
        </div>
    );

    return (
        <div className="w-full h-full bg-black text-white flex flex-col font-sans">
            {/* Hidden file input */}
            <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
            />

            {/* Header */}
            <header className="w-full relative flex-shrink-0">
                <div className="bg-gray-800 px-2 py-3 flex items-center justify-between relative">
                    {/* Back button on the far left */}
                    <button onClick={onBack} className="py-2 px-0 text-gray-400 hover:text-white transition-colors z-10" aria-label={translate('common.back')}>
                        <ChevronLeftIcon className="w-7 h-7" />
                    </button>

                    {/* All Grades Title - Centered */}
                    <h1 className="text-2xl font-bold text-white text-center absolute left-1/2 transform -translate-x-1/2 top-1/2 -translate-y-1/2 w-max z-0">
                        {translate('allGrades.title')}
                    </h1>
                    {/* Invisible element to balance the header content and keep the title centered */}
                    <div className="w-7 h-7 invisible" aria-hidden="true"></div>
                </div>
            </header>

            {/* Main Content - Scrollable */}
            <main className="flex-grow overflow-y-auto custom-scrollbar px-2 pb-6">
                {/* Grade Type Title (e.g., "Abaca Grades" or "Piña Grades") */}
                <h2 className="text-xl font-bold text-gray-200 mt-4 mb-4">
                    {activeFiberType === 'abaca' ? translate('allGrades.abacaGradesTitle') : translate('allGrades.pinaGradesTitle')}
                </h2>

                {/* Segmented Control - Left Aligned */}
                <div className="flex justify-start mb-4"> {/* Adjusted margin-bottom for spacing */}
                    <div className="inline-flex bg-gray-800 rounded-full p-1">
                        <button
                            onClick={() => setActiveFiberType('abaca')}
                            className={`px-4 py-1.5 text-base font-medium rounded-full transition-colors ${
                                activeFiberType === 'abaca'
                                    ? 'bg-green-600 text-white shadow-sm'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                            }`}
                        >
                            {translate('home.abaca')}
                        </button>
                        <button
                            onClick={() => setActiveFiberType('pina')}
                            className={`px-4 py-1.5 text-base font-medium rounded-full transition-colors ${
                                activeFiberType === 'pina'
                                    ? 'bg-green-600 text-white shadow-sm'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                            }`}
                        >
                            {translate('home.pina')}
                        </button>
                    </div>
                </div>

                {/* Grade Grid */}
                {activeFiberType === 'abaca' ? renderGradeGrid(abacaGrades, 'abaca') : renderGradeGrid(pinaGrades, 'pina')}
            </main>
        </div>
    );
};

export default AllGradesView;
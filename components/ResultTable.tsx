import React from 'react';
import { PrescriptionItem } from '../types';
import { t } from '../i18n';

interface ResultTableProps {
  data: PrescriptionItem[];
  selectedIndices: number[];
  onSelectionChange: (newSelection: number[]) => void;
}

const ResultTable: React.FC<ResultTableProps> = ({ data, selectedIndices, onSelectionChange }) => {
  if (data.length === 0) {
    return (
      <div className="text-center p-8 border border-yellow-300 bg-yellow-50 rounded-lg">
        <h3 className="text-lg font-medium text-yellow-800">{t('noMedsFound')}</h3>
        <p className="mt-1 text-sm text-yellow-700">{t('noMedsFoundDetail')}</p>
      </div>
    );
  }

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      onSelectionChange(data.map((_, index) => index));
    } else {
      onSelectionChange([]);
    }
  };

  const handleRowSelect = (index: number) => {
    const newSelection = selectedIndices.includes(index)
      ? selectedIndices.filter(i => i !== index)
      : [...selectedIndices, index];
    onSelectionChange(newSelection);
  };

  const isAllSelected = data.length > 0 && selectedIndices.length === data.length;

  return (
    <div className="overflow-x-auto">
      <h2 className="text-xl font-semibold text-slate-800 mb-4">{t('prescriptionSummary')}</h2>
      <div className="shadow border-b border-gray-200 sm:rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                 <div className="flex items-center">
                    <input
                      id="select-all"
                      type="checkbox"
                      className="h-4 w-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                      checked={isAllSelected}
                      onChange={handleSelectAll}
                    />
                    <label htmlFor="select-all" className="ml-2">{t('include')}</label>
                 </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('medication')}
              </th>
               <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('dose')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('frequency')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('duration')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((item, index) => (
              <tr key={index} className={`hover:bg-gray-50 ${selectedIndices.includes(index) ? '' : 'opacity-50'}`}>
                <td className="px-6 py-4 whitespace-nowrap">
                    <input
                        type="checkbox"
                        className="h-4 w-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                        checked={selectedIndices.includes(index)}
                        onChange={() => handleRowSelect(index)}
                        aria-label={`Select ${item.medicamento}`}
                    />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.medicamento || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.dosis || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.frecuencia || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.duracion || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ResultTable;
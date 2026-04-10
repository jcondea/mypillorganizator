import React, { useState } from 'react';
import { t } from '../i18n';

interface TermsModalProps {
  onAccept: () => void;
  onCancel: () => void;
}

const TermsModal: React.FC<TermsModalProps> = ({ onAccept, onCancel }) => {
  const [isAccepted, setIsAccepted] = useState(false);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" role="dialog" aria-modal="true" aria-labelledby="terms-title">
      <div className="bg-white rounded-lg shadow-xl p-6 m-4 max-w-md w-full">
        <h2 id="terms-title" className="text-xl font-bold text-slate-800 mb-4">{t('termsTitle')}</h2>
        <div className="text-sm text-slate-600 space-y-3 mb-6">
          <p>{t('termsContent1')}</p>
          <p className="font-semibold">{t('termsContent2')}</p>
        </div>
        <div className="flex items-center mb-6">
          <input
            id="terms-checkbox"
            type="checkbox"
            checked={isAccepted}
            onChange={() => setIsAccepted(!isAccepted)}
            className="h-4 w-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
          />
          <label htmlFor="terms-checkbox" className="ml-2 block text-sm text-slate-700">
            {t('termsCheckboxLabel')}
          </label>
        </div>
        <div className="flex justify-end gap-4">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500"
          >
            {t('cancel')}
          </button>
          <button
            onClick={onAccept}
            disabled={!isAccepted}
            className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:bg-slate-400 disabled:cursor-not-allowed"
          >
            {t('termsAccept')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;

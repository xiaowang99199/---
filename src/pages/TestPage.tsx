import React from 'react';
import { TestPanel } from '../components/TestPanel';
import { ChevronLeft } from 'lucide-react';

interface TestPageProps {
  onBack?: () => void;
}

export const TestPage: React.FC<TestPageProps> = ({ onBack }) => {
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      window.history.back();
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={handleBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6 transition-colors"
        >
          <ChevronLeft size={20} />
          Back
        </button>
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Test Suite Dashboard</h1>
          <p className="text-gray-600 mt-2">Vitest Runner - Press Ctrl+T to close</p>
        </div>
        <TestPanel onClose={handleBack} />
      </div>
    </div>
  );
};

export default TestPage;

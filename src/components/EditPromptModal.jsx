import React, { useState } from 'react';
import { Button } from './ui';

const EditPromptModal = ({ isOpen, onClose, onSubmit, title, currentContent }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!prompt.trim()) return;

    setIsLoading(true);
    try {
      await onSubmit(prompt);
      setPrompt('');
      onClose();
    } catch (error) {
      console.error('Error submitting edit:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmit();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl leading-none"
            disabled={isLoading}
          >
            ×
          </button>
        </div>

        {currentContent && (
          <div className="mb-4 p-3 bg-gray-700 rounded text-sm">
            <div className="text-gray-400 mb-2">Current content:</div>
            <div className="text-white whitespace-pre-wrap max-h-40 overflow-y-auto">
              {currentContent}
            </div>
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            What changes would you like to make?
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g., 'Make the introduction more beginner-friendly' or 'Add more examples about real-world applications'"
            className="w-full h-32 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            disabled={isLoading}
            autoFocus
          />
          <div className="text-xs text-gray-400 mt-1">
            Press Ctrl+Enter to submit
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!prompt.trim() || isLoading}
          >
            {isLoading ? 'Applying changes...' : 'Apply Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EditPromptModal;

import React, { useState } from 'react';
import { X, Edit, Sparkles } from 'lucide-react';
import MarkdownEditor from './MarkdownEditor';
import PromptEditor from './PromptEditor';
import { editSubBlockContent } from '../services/api';

const EditContentModal = ({
  isOpen,
  onClose,
  content,
  courseId,
  blockNumber,
  subBlockIndex,
  onSave
}) => {
  const [editMode, setEditMode] = useState('manual'); // 'manual' | 'prompt'
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleManualSave = async (updatedContent) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await editSubBlockContent(
        courseId,
        blockNumber,
        subBlockIndex,
        {
          edit_type: 'manual',
          content: updatedContent
        }
      );

      // Notify parent component
      onSave(result.updated_content);
      onClose();
    } catch (err) {
      console.error('Failed to save content:', err);
      setError(err.message || 'Failed to save content. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePromptSubmit = async (prompt) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await editSubBlockContent(
        courseId,
        blockNumber,
        subBlockIndex,
        {
          edit_type: 'prompt',
          prompt: prompt
        }
      );

      // Notify parent component
      onSave(result.updated_content);
      onClose();
    } catch (err) {
      console.error('Failed to apply AI edits:', err);
      setError(err.message || 'Failed to apply changes. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              Edit Content
            </h2>
            <button
              onClick={onClose}
              disabled={isLoading}
              className="text-gray-400 hover:text-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 px-6">
            <nav className="flex space-x-4" aria-label="Edit mode">
              <button
                onClick={() => setEditMode('manual')}
                disabled={isLoading}
                className={`
                  py-3 px-4 text-sm font-medium border-b-2 transition-colors
                  disabled:opacity-50 disabled:cursor-not-allowed
                  ${editMode === 'manual'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <Edit className="inline h-4 w-4 mr-2" />
                Manual Edit
              </button>
              <button
                onClick={() => setEditMode('prompt')}
                disabled={isLoading}
                className={`
                  py-3 px-4 text-sm font-medium border-b-2 transition-colors
                  disabled:opacity-50 disabled:cursor-not-allowed
                  ${editMode === 'prompt'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <Sparkles className="inline h-4 w-4 mr-2" />
                Edit with AI
              </button>
            </nav>
          </div>

          {/* Error display */}
          {error && (
            <div className="mx-6 mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <X className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-semibold text-red-900">Error</h4>
                  <p className="text-xs text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {editMode === 'manual' ? (
              <MarkdownEditor
                initialContent={content}
                onSave={handleManualSave}
                onCancel={onClose}
                isLoading={isLoading}
                courseId={courseId}
                blockNumber={blockNumber}
                subBlockIndex={subBlockIndex}
              />
            ) : (
              <PromptEditor
                onSubmit={handlePromptSubmit}
                onCancel={onClose}
                isLoading={isLoading}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditContentModal;

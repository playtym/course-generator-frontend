import React, { useState } from 'react';
import { Sparkles, Save, X, Loader2 } from 'lucide-react';

const PromptEditor = ({
  onSubmit,
  onCancel,
  isLoading
}) => {
  const [prompt, setPrompt] = useState('');

  const handleApply = async () => {
    if (!prompt.trim()) return;
    await onSubmit(prompt);
  };

  // Example prompts for user guidance
  const examplePrompts = [
    "Add more practical examples",
    "Simplify the explanation for beginners",
    "Add a code snippet demonstrating the concept",
    "Make it more concise",
    "Add a section on common pitfalls"
  ];

  return (
    <div className="space-y-4">
      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <Sparkles className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-blue-900 mb-1">
              AI-Assisted Editing
            </h3>
            <p className="text-xs text-blue-700">
              Describe how you want to modify the content. The AI will understand your instructions and update the content accordingly.
            </p>
          </div>
        </div>
      </div>

      {/* Prompt input */}
      <div className="space-y-2">
        <label htmlFor="edit-prompt" className="block text-sm font-medium text-gray-700">
          What would you like to change?
        </label>
        <textarea
          id="edit-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="E.g., 'Add more examples', 'Simplify the explanation', 'Add a code snippet for error handling'..."
          rows={6}
          disabled={isLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed resize-none"
        />
      </div>

      {/* Example prompts */}
      <div className="space-y-2">
        <p className="text-xs text-gray-600 font-medium">Quick suggestions:</p>
        <div className="flex flex-wrap gap-2">
          {examplePrompts.map((example, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setPrompt(example)}
              disabled={isLoading}
              className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <X className="inline h-4 w-4 mr-1" />
          Cancel
        </button>
        <button
          type="button"
          onClick={handleApply}
          disabled={!prompt.trim() || isLoading}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Applying Changes...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>Apply Changes</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default PromptEditor;

import React from 'react';
import { Alert, Button } from './ui';
import { AlertCircle } from 'lucide-react';

/**
 * ValidationFeedback Component
 * Displays validation errors with suggested resolutions
 *
 * @param {string} feedback - Error message from validation
 * @param {string[]} resolutions - Array of suggested fixes
 * @param {function} onRetry - Callback to return to input stage
 */
const ValidationFeedback = ({ feedback, resolutions = [], onRetry }) => {
  return (
    <div className="w-full max-w-2xl mx-auto animate-slide-up">
      <Alert variant="info" className="relative">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-blue-300 mb-2">Let's refine this request</h3>
            <p className="text-blue-400/90 mb-4 leading-relaxed">{feedback}</p>

            {resolutions && resolutions.length > 0 && (
              <div className="space-y-2">
                <p className="font-medium text-blue-300 text-sm">Here are some suggestions:</p>
                <ul className="space-y-1.5 ml-4">
                  {resolutions.map((resolution, index) => (
                    <li
                      key={index}
                      className="text-sm text-blue-400/80 flex items-start gap-2"
                    >
                      <span className="text-blue-500 mt-1">•</span>
                      <span>{resolution}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6">
              <Button
                variant="primary"
                size="md"
                onClick={onRetry}
              >
                Adjust Request
              </Button>
            </div>
          </div>
        </div>
      </Alert>
    </div>
  );
};

export default ValidationFeedback;

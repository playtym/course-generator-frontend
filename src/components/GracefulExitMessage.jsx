import React from 'react';
import { Alert, Button } from './ui';
import { Lightbulb, RotateCcw } from 'lucide-react';

/**
 * GracefulExitMessage Component
 * Displays a friendly message when max negotiation rounds are reached
 *
 * @param {string} message - The graceful exit message from backend
 * @param {function} onStartOver - Callback to return to input and begin fresh
 */
const GracefulExitMessage = ({
  message = "In my experience, it's better to start the course generation from the start to avoid confusing my LLM brain since we haven't been able to reach an agreement.",
  onStartOver
}) => {
  return (
    <div className="w-full max-w-2xl mx-auto animate-slide-up">
      <Alert variant="info" className="relative overflow-hidden">
        <div className="flex items-start gap-4">
          {/* Icon with subtle float animation */}
          <div className="flex-shrink-0 animate-float">
            <div className="w-12 h-12 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
              <Lightbulb className="w-6 h-6 text-blue-400" />
            </div>
          </div>

          <div className="flex-1">
            <h3 className="font-semibold text-blue-300 mb-3 text-lg">
              Let's Start Fresh
            </h3>

            <p className="text-blue-400/90 leading-relaxed mb-4">
              {message}
            </p>

            <div className="p-3 bg-blue-950/30 border border-blue-800/30 rounded-lg mb-6">
              <p className="text-sm text-blue-300/80">
                💡 <strong>Pro tip:</strong> Try being more specific about your learning goals,
                preferred topics, or any constraints you have. This helps me create a better outline on the first try!
              </p>
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={onStartOver}
              className="group"
            >
              <RotateCcw className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform duration-500" />
              Start Over
            </Button>
          </div>
        </div>
      </Alert>
    </div>
  );
};

export default GracefulExitMessage;

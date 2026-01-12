import React, { useState } from 'react';
import { Card, Button, Textarea } from './ui';
import { CheckCircle, Edit3, BookOpen, ChevronRight } from 'lucide-react';

/**
 * ScopeProposal Component
 * Displays proposed course scope with approve/reject options
 *
 * @param {string[]} blockTopics - Array of proposed block topics
 * @param {number} negotiationRound - Current negotiation round (not shown to user)
 * @param {function} onApprove - Callback for approval
 * @param {function} onReject - Callback with feedback string
 * @param {boolean} loading - Loading state during submission
 */
const ScopeProposal = ({
  blockTopics = [],
  negotiationRound = 0,
  onApprove,
  onReject,
  loading = false
}) => {
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackError, setFeedbackError] = useState('');

  const handleApprove = () => {
    onApprove();
  };

  const handleRequestChanges = () => {
    setShowFeedback(true);
    setFeedbackError('');
  };

  const handleSubmitFeedback = () => {
    if (!feedback.trim()) {
      setFeedbackError('Please provide feedback on what you\'d like to change');
      return;
    }
    onReject(feedback);
  };

  const handleCancelFeedback = () => {
    setShowFeedback(false);
    setFeedback('');
    setFeedbackError('');
  };

  return (
    <div className="w-full max-w-3xl mx-auto animate-slide-up">
      <Card className="relative overflow-hidden border-white/10 backdrop-blur-xl bg-black/40">
        {/* Gradient accent line at top */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 to-blue-600 shadow-[0_0_15px_rgba(14,165,233,0.5)]"></div>

        <div className="pt-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-500/10 to-blue-600/10 border border-sky-500/20 mb-5 shadow-inner shadow-sky-500/10">
              <BookOpen className="w-10 h-10 text-sky-400" />
            </div>
            <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-100 to-blue-200 mb-3">
              Proposed Course Outline
            </h2>
            <p className="text-gray-400 max-w-lg mx-auto">
              Review the learning blocks I've prepared for your course
            </p>
          </div>

          {/* Block Topics List */}
          <div className="space-y-3 mb-8">
            {blockTopics.map((topic, index) => (
              <div
                key={index}
                className="group flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-sky-500/30 hover:bg-white/10 transition-all duration-300 hover:shadow-lg hover:shadow-sky-500/10 hover:-translate-y-0.5"
              >
                {/* Block Number Badge */}
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-sky-500/20 group-hover:scale-110 transition-transform duration-300">
                  {index + 1}
                </div>

                {/* Block Topic */}
                <div className="flex-1 pt-2">
                  <p className="text-gray-200 font-medium leading-relaxed group-hover:text-white transition-colors">
                    {topic}
                  </p>
                </div>

                {/* Chevron Icon */}
                <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-sky-400 transition-colors flex-shrink-0 mt-2.5 opacity-50 group-hover:opacity-100" />
              </div>
            ))}
          </div>

          {/* Action Buttons or Feedback Form */}
          {!showFeedback ? (
            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-white/5">
              <Button
                variant="primary"
                size="lg"
                onClick={handleApprove}
                disabled={loading}
                loading={loading}
                className="flex-1 group relative overflow-hidden text-lg"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Approve & Continue
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-sky-400 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </Button>

              <Button
                variant="secondary"
                size="lg"
                onClick={handleRequestChanges}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 text-lg hover:text-sky-300 transition-colors"
              >
                <Edit3 className="w-5 h-5" />
                Request Changes
              </Button>
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in bg-white/5 rounded-xl p-6 border border-white/10">
              <div className="border border-sky-500/30 bg-sky-500/10 rounded-lg p-4 mb-2">
                <p className="text-sky-200 text-sm font-medium mb-1">
                  What would you like to change?
                </p>
                <p className="text-sky-400/70 text-xs">
                   Be specific about topics to add, remove, or modify.
                </p>
              </div>
              
              <Textarea
                rows={4}
                placeholder="e.g., 'Please add a section about React Hooks' or 'Make the first section more beginner friendly'..."
                value={feedback}
                onChange={(e) => {
                  setFeedback(e.target.value);
                  setFeedbackError('');
                }}
                error={feedbackError}
                className="mb-0 bg-black/50 border-white/10"
              />

              <div className="flex gap-4 pt-2">
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleSubmitFeedback}
                  disabled={loading}
                  loading={loading}
                  className="flex-1"
                >
                  Submit Feedback
                </Button>
                <Button
                  variant="ghost"
                  size="md"
                  onClick={handleCancelFeedback}
                  disabled={loading}
                  className="px-6"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Subtle info text */}
          <p className="text-center text-gray-500 text-sm mt-6">
            You can refine this outline to match your learning goals
          </p>
        </div>
      </Card>
    </div>
  );
};

export default ScopeProposal;

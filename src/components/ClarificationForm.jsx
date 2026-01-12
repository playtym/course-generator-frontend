import React, { useState } from 'react';
import { Card, Textarea, Button, Alert } from './ui';
import { MessageCircle, Send, ArrowLeft } from 'lucide-react';

const ClarificationForm = ({ 
  questions = [], 
  topic = '', 
  onSubmit, 
  onBack,
  loading = false 
}) => {
  const [responses, setResponses] = useState(Array(questions.length).fill(''));
  const [errors, setErrors] = useState({});

  const handleResponseChange = (index, value) => {
    const newResponses = [...responses];
    newResponses[index] = value;
    setResponses(newResponses);
    
    // Clear error for this field
    if (errors[index]) {
      const newErrors = { ...errors };
      delete newErrors[index];
      setErrors(newErrors);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    responses.forEach((response, index) => {
      if (!response.trim()) {
        newErrors[index] = 'This response is required.';
      } else if (response.trim().length < 3) {
        newErrors[index] = 'Please provide a more detailed response.';
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(responses.map(r => r.trim()));
    }
  };

  const progress = responses.filter(r => r.trim()).length;
  const progressPercentage = (progress / questions.length) * 100;

  return (
    <div className="w-full max-w-3xl mx-auto animate-slide-up">
      <div className="w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-r from-sky-500 to-blue-600 p-3 rounded-2xl shadow-lg shadow-sky-500/30">
              <MessageCircle className="w-8 h-8 text-white" />
            </div>
          </div>

          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-sky-200 mb-3">
            Help Me Understand
          </h1>
          <p className="text-lg text-gray-400 mb-4 max-w-xl mx-auto">
            I need a few more details to create the perfect course for you.
          </p>

          {topic && (
            <div className="bg-sky-950/20 border border-sky-800/30 rounded-full px-6 py-2 mb-6 inline-block backdrop-blur-sm">
              <p className="text-sm text-sky-200">Creating course for: <span className="font-semibold text-white">"{topic}"</span></p>
            </div>
          )}
        </div>

        {/* Progress Indicator */}
        <Card padding="p-6" className="mb-6 backdrop-blur-xl bg-black/40 border-white/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-sky-200">
              Progress: {progress} of {questions.length} questions answered
            </span>
            <span className="text-sm font-bold text-sky-400">
              {Math.round(progressPercentage)}%
            </span>
          </div>
          <div className="bg-gray-800/50 rounded-full h-2 overflow-hidden border border-white/5">
            <div
              className="bg-gradient-to-r from-sky-500 to-blue-600 h-full transition-all duration-500 ease-out shadow-[0_0_10px_rgba(14,165,233,0.5)]"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </Card>

        {/* Questions Form */}
        <Card className="mb-6 backdrop-blur-xl bg-black/40 border-white/5">
          <form onSubmit={handleSubmit} className="space-y-8">
            {questions.map((question, index) => (
              <div key={index} className="space-y-2 group">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-sky-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-sky-500/20 group-hover:scale-110 transition-transform duration-300">
                    <span className="text-white text-sm font-bold">{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <label className="block text-lg font-medium text-gray-200 mb-3 group-hover:text-white transition-colors">
                      {question}
                    </label>
                    <Textarea
                      value={responses[index]}
                      onChange={(e) => handleResponseChange(index, e.target.value)}
                      placeholder="Please provide a detailed response..."
                      error={errors[index]}
                      rows={3}
                      className="text-base bg-black/50 border-white/10 focus:border-sky-500/50"
                    />
                  </div>
                </div>
              </div>
            ))}
            
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-800">
              <Button
                type="button"
                variant="secondary"
                onClick={onBack}
                disabled={loading}
                className="sm:w-auto order-2 sm:order-1"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Start Over
              </Button>

              <Button
                type="submit"
                size="lg"
                loading={loading}
                disabled={loading || progress === 0}
                className="flex-1 sm:flex-none sm:w-auto order-1 sm:order-2"
              >
                <Send className="w-5 h-5 mr-2" />
                {loading ? 'Creating Course...' : 'Create My Course'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Help Text */}
        <Alert variant="info" className="text-center">
          <p className="text-sm">
            💡 <strong>Tip:</strong> The more specific your answers, the better I can tailor your course to your exact needs.
          </p>
        </Alert>
      </div>
    </div>
  );
};

export default ClarificationForm;
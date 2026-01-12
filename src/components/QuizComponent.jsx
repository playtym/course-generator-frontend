import { useState } from 'react';
import { Button } from './ui';
import { CheckCircle, XCircle, AlertCircle, ChevronRight } from 'lucide-react';

const QuizComponent = ({ courseId, blockNumber, questions, onQuizComplete, onNextBlock }) => {
    const [selectedAnswers, setSelectedAnswers] = useState(Array(questions.length).fill(null));
    const [quizResults, setQuizResults] = useState(null);
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [error, setError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleAnswerSelect = (questionIndex, answerIndex) => {
        if (hasSubmitted) return; // Don't allow changes after submission

        const newAnswers = [...selectedAnswers];
        newAnswers[questionIndex] = answerIndex;
        setSelectedAnswers(newAnswers);
        setError(null);
    };

    const handleSubmit = async () => {
        // Validate all questions answered
        if (selectedAnswers.some(answer => answer === null)) {
            setError('Please answer all questions before submitting');
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            const { submitQuiz } = await import('../services/api');
            const result = await submitQuiz(courseId, blockNumber, selectedAnswers);

            setQuizResults(result);
            setHasSubmitted(true);

            // Notify parent component
            if (onQuizComplete) {
                onQuizComplete({
                    score: result.score,
                    total: result.total,
                    percentage: result.percentage
                });
            }
        } catch (err) {
            setError(err.message || 'Failed to submit quiz');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Block {blockNumber} Quiz
                </h2>
                <p className="text-gray-600">
                    Test your understanding of this block
                </p>
            </div>

            {/* Questions */}
            <div className="space-y-6">
                {questions.map((question, qIndex) => (
                    <div key={qIndex} className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 border border-gray-200 rounded-lg shadow-sm">
                        <h3 className="font-semibold text-gray-900 mb-4">
                            Question {qIndex + 1} of {questions.length}
                        </h3>
                        <p className="text-gray-700 mb-4">{question.question_text}</p>

                        {/* Answer Options */}
                        <div className="space-y-3">
                            {question.options.map((option, oIndex) => {
                                const isSelected = selectedAnswers[qIndex] === oIndex;
                                const isCorrect = hasSubmitted && quizResults?.results[qIndex]?.correct_answer === oIndex;
                                const isUserAnswer = hasSubmitted && selectedAnswers[qIndex] === oIndex;
                                const showResult = hasSubmitted;

                                let optionClass = 'border-2 p-4 rounded-lg cursor-pointer transition-all ';

                                if (!showResult) {
                                    // Before submission
                                    optionClass += isSelected
                                        ? 'border-blue-500 bg-blue-50'
                                        : 'border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400';
                                } else {
                                    // After submission
                                    if (isCorrect) {
                                        optionClass += 'border-green-200 bg-green-50';
                                    } else if (isUserAnswer && !isCorrect) {
                                        optionClass += 'border-red-200 bg-red-50';
                                    } else {
                                        optionClass += 'border-gray-200 bg-white';
                                    }
                                }

                                return (
                                    <div
                                        key={oIndex}
                                        className={optionClass}
                                        onClick={() => handleAnswerSelect(qIndex, oIndex)}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-3">
                                                <div
                                                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                                        isSelected && !showResult
                                                            ? 'border-blue-500 bg-blue-500'
                                                            : 'border-gray-300'
                                                    }`}
                                                >
                                                    {isSelected && !showResult && (
                                                        <div className="w-3 h-3 bg-white rounded-full" />
                                                    )}
                                                </div>
                                                <span className="text-gray-900">{option}</span>
                                            </div>
                                            {showResult && (
                                                <>
                                                    {isCorrect && (
                                                        <CheckCircle className="w-5 h-5 text-green-700" />
                                                    )}
                                                    {isUserAnswer && !isCorrect && (
                                                        <XCircle className="w-5 h-5 text-red-700" />
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Show explanation after submission */}
                        {hasSubmitted && quizResults?.results[qIndex]?.explanation && (
                            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <p className="text-sm text-blue-900">
                                    <strong>Explanation:</strong> {quizResults.results[qIndex].explanation}
                                </p>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Error Message */}
            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
                    <AlertCircle className="w-5 h-5 text-red-700" />
                    <span className="text-red-700">{error}</span>
                </div>
            )}

            {/* Submit/Results Section */}
            {!hasSubmitted ? (
                <div className="text-center">
                    <Button
                        size="lg"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="min-w-[200px]"
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
                    </Button>
                </div>
            ) : (
                <div className="p-6 bg-green-50 border border-green-200 rounded-lg shadow-sm">
                    <div className="text-center">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">
                            Quiz Complete!
                        </h3>
                        <div className="flex items-center justify-center space-x-4 mb-4">
                            <div className="text-4xl font-bold text-green-700">
                                {quizResults.score}/{quizResults.total}
                            </div>
                            <div className="text-2xl text-gray-700">
                                ({Math.round(quizResults.percentage)}%)
                            </div>
                        </div>
                        <p className="text-gray-700 mb-6">
                            {quizResults.percentage >= 80
                                ? 'Excellent work! You have a strong understanding of this material.'
                                : quizResults.percentage >= 60
                                ? 'Good job! Review the explanations above to strengthen your understanding.'
                                : 'Keep learning! Review the material and try again.'}
                        </p>
                        {onNextBlock && (
                            <Button size="lg" onClick={onNextBlock} className="group">
                                Next Block
                                <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default QuizComponent;

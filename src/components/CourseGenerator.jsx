import React, { useReducer, useCallback, useEffect } from 'react';
import { Alert } from './ui';
import UserInput from './UserInput';
import ThinkingIndicator from './ThinkingIndicator';
import ClarificationForm from './ClarificationForm';
import CourseOutline from './CourseOutline';
import ContentGenerationProgress from './ContentGenerationProgress';
import CourseViewer from './CourseViewer';
import ValidationFeedback from './ValidationFeedback';
import ScopeProposal from './ScopeProposal';
import GracefulExitMessage from './GracefulExitMessage';
import {
  startContentGeneration,
  editCourseOutline,
  editBlock,
  deleteBlock,
  deleteSubBlock,
  startScoping,
  submitClarification,
  approveScope,
  startCoursePlanning,
  getCourseStatus
} from '../services/api';
import { AlertTriangle, RefreshCw } from 'lucide-react';

// State management with useReducer - NEW SCOPING FLOW
const initialState = {
  stage: 'idle', // 'idle', 'validating', 'scoping_questions', 'scope_proposal', 'max_rounds_reached', 'planning_course', 'completed', 'content_generating', 'viewing_content', 'error'
  courseId: null,
  scopingThreadId: null,
  topic: '',
  timeConstraint: null,

  // Scoping state
  questions: [],
  proposedScope: null,
  negotiationRound: 0,
  validationFeedback: null,
  validationResolutions: [],
  gracefulExitMessage: null,
  scopingOutput: null,

  // Course state
  courseOutline: null,
  isTechnical: false,
  bannerImageUrl: null,  // Banner URL from content generation
  errorMessage: '',
  loading: false
};

const courseReducer = (state, action) => {
  switch (action.type) {
    case 'START_SCOPING':
      return {
        ...state,
        stage: 'validating',
        topic: action.payload.topic,
        timeConstraint: action.payload.timeConstraint,
        loading: true,
        errorMessage: ''
      };

    case 'VALIDATION_FAILED':
      return {
        ...state,
        stage: 'idle',
        validationFeedback: action.payload.feedback,
        validationResolutions: action.payload.resolutions || [],
        loading: false
      };

    case 'SCOPING_QUESTIONS_READY':
      return {
        ...state,
        stage: 'scoping_questions',
        scopingThreadId: action.payload.scopingThreadId,
        questions: action.payload.questions,
        validationFeedback: null,
        validationResolutions: [],
        loading: false
      };

    case 'SCOPE_PROPOSAL_READY':
      return {
        ...state,
        stage: 'scope_proposal',
        scopingThreadId: action.payload.scopingThreadId || state.scopingThreadId,
        proposedScope: action.payload.proposedScope,
        negotiationRound: action.payload.negotiationRound || 0,
        loading: false
      };

    case 'START_COURSE_PLANNING':
      return {
        ...state,
        stage: 'planning_course',
        courseId: action.payload.courseId,
        scopingOutput: action.payload.scopingOutput,
        isTechnical: action.payload.isTechnical || false,
        scopingThreadId: null, // Discard after approval
        loading: true
      };

    case 'COURSE_PLANNING_COMPLETE':
      return {
        ...state,
        stage: 'completed',
        courseOutline: action.payload.courseOutline,
        loading: false
      };

    case 'MAX_ROUNDS_REACHED':
      return {
        ...state,
        stage: 'max_rounds_reached',
        gracefulExitMessage: action.payload.message,
        loading: false
      };

    case 'SET_ERROR':
      return {
        ...state,
        stage: 'error',
        errorMessage: action.payload.message,
        loading: false
      };

    case 'RESET':
      return initialState;

    case 'RETRY_FROM_ERROR':
      return {
        ...state,
        stage: 'idle',
        errorMessage: '',
        loading: false
      };

    case 'START_CONTENT_GENERATION':
      return {
        ...state,
        stage: 'content_generating',
        loading: true
      };

    case 'CONTENT_READY':
      return {
        ...state,
        stage: 'viewing_content',
        bannerImageUrl: action.payload.bannerUrl,  // Store banner URL
        loading: false
      };

    case 'CONTENT_GENERATION_ERROR':
      return {
        ...state,
        stage: 'error',
        errorMessage: action.payload.message,
        loading: false
      };

    case 'UPDATE_COURSE_OUTLINE':
      return {
        ...state,
        courseOutline: action.payload.courseOutline
      };

    default:
      return state;
  }
};

const CourseGenerator = () => {
  const [state, dispatch] = useReducer(courseReducer, initialState);

  // Poll for course planning completion
  useEffect(() => {
    if (state.stage !== 'planning_course' || !state.courseId) return;

    const pollInterval = setInterval(async () => {
      try {
        const statusResponse = await getCourseStatus(state.courseId);

        if (statusResponse.success && statusResponse.stage === 'completed') {
          clearInterval(pollInterval);
          dispatch({
            type: 'COURSE_PLANNING_COMPLETE',
            payload: {
              courseOutline: statusResponse.data.course_outline
            }
          });
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(pollInterval);
  }, [state.stage, state.courseId]);

  // Start scoping with new flow
  const handleStartCourse = useCallback(async (topic, timeConstraint = null) => {
    dispatch({ type: 'START_SCOPING', payload: { topic, timeConstraint } });

    try {
      const response = await startScoping(topic, timeConstraint);

      if (response.success === false && (response.status === 'rejected' || response.status === 'needs_revision')) {
        // Validation failed (structural issues or contradictions)
        dispatch({
          type: 'VALIDATION_FAILED',
          payload: {
            feedback: response.feedback,
            resolutions: response.resolutions || []
          }
        });
      } else if (response.success && response.stage === 'questions') {
        // Questions ready
        dispatch({
          type: 'SCOPING_QUESTIONS_READY',
          payload: {
            scopingThreadId: response.scoping_thread_id,
            questions: response.state.clarification_questions
          }
        });
      } else if (response.success && response.stage === 'proposal') {
        // Direct to proposal (no questions needed)
        dispatch({
          type: 'SCOPE_PROPOSAL_READY',
          payload: {
            scopingThreadId: response.scoping_thread_id,
            proposedScope: response.state.proposed_scope.block_topics
          }
        });
      } else {
        throw new Error(response.message || 'Failed to start scoping');
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: { message: error.message }
      });
    }
  }, []);

  // Submit clarification responses
  const handleSubmitClarification = useCallback(async (responses) => {
    dispatch({ type: 'START_SCOPING', payload: { topic: state.topic } });

    try {
      const response = await submitClarification(state.scopingThreadId, responses);

      if (response.success && response.stage === 'proposal') {
        dispatch({
          type: 'SCOPE_PROPOSAL_READY',
          payload: {
            proposedScope: response.state.proposed_scope.block_topics,
            negotiationRound: 0
          }
        });
      } else if (response.success && response.stage === 'questions') {
        // Agent asked more questions
        dispatch({
          type: 'SCOPING_QUESTIONS_READY',
          payload: {
            scopingThreadId: state.scopingThreadId,
            questions: response.state.clarification_questions
          }
        });
      } else {
        throw new Error(response.message || 'Failed to submit clarification');
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: { message: error.message }
      });
    }
  }, [state.scopingThreadId, state.topic]);

  // Approve scope and start course planning
  const handleApproveScope = useCallback(async () => {
    dispatch({ type: 'START_SCOPING', payload: { topic: state.topic } });

    try {
      const response = await approveScope(state.scopingThreadId, true);

      if (response.success && response.status === 'approved') {
        // Add course_id to scoping_output for backend
        const scopingOutputWithId = {
          ...response.scoping_output,
          course_id: response.course_id
        };

        // Start course planning with scoping output
        dispatch({
          type: 'START_COURSE_PLANNING',
          payload: {
            courseId: response.course_id,
            scopingOutput: scopingOutputWithId,
            isTechnical: response.scoping_output.is_technical || false
          }
        });

        // Now call the course planning agent
        // The backend will run it and we'll poll for completion via ThinkingIndicator
        const planningResponse = await startCoursePlanning(scopingOutputWithId);

        if (!planningResponse.success) {
          throw new Error(planningResponse.message || 'Failed to start course planning');
        }

        // ThinkingIndicator will poll /agent-progress and call handleCoursePlanningComplete when done
      } else {
        throw new Error(response.message || 'Failed to approve scope');
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: { message: error.message }
      });
    }
  }, [state.scopingThreadId, state.topic]);

  // Handle course planning completion - called by ThinkingIndicator
  const handleCoursePlanningComplete = useCallback(async () => {
    try {
      const statusResponse = await getCourseStatus(state.courseId);

      if (statusResponse.success && statusResponse.stage === 'completed') {
        dispatch({
          type: 'COURSE_PLANNING_COMPLETE',
          payload: {
            courseOutline: statusResponse.data.course_outline
          }
        });
      } else {
        throw new Error('Course planning not completed');
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: { message: error.message }
      });
    }
  }, [state.courseId]);

  // Reject scope with feedback
  const handleRejectScope = useCallback(async (feedback) => {
    dispatch({ type: 'START_SCOPING', payload: { topic: state.topic } });

    try {
      const response = await approveScope(state.scopingThreadId, false, feedback);

      if (response.success && response.status === 'max_rounds_reached') {
        // Max rounds reached
        dispatch({
          type: 'MAX_ROUNDS_REACHED',
          payload: {
            message: response.message
          }
        });
      } else if (response.success && response.status === 'revising') {
        if (response.stage === 'proposal') {
          // New proposal ready
          dispatch({
            type: 'SCOPE_PROPOSAL_READY',
            payload: {
              proposedScope: response.state.proposed_scope.block_topics,
              negotiationRound: response.negotiation_round || 0
            }
          });
        } else if (response.stage === 'questions') {
          // Agent needs clarification
          dispatch({
            type: 'SCOPING_QUESTIONS_READY',
            payload: {
              scopingThreadId: state.scopingThreadId,
              questions: response.state.clarification_questions
            }
          });
        }
      } else {
        throw new Error(response.message || 'Failed to process feedback');
      }
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: { message: error.message }
      });
    }
  }, [state.scopingThreadId, state.topic]);

  // Reset the entire process
  const handleStartOver = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  // Retry from error state
  const handleRetry = useCallback(() => {
    dispatch({ type: 'RETRY_FROM_ERROR' });
  }, []);

  // Download course outline
  const handleDownload = useCallback(() => {
    if (!state.courseOutline) return;

    const courseText = `${state.courseOutline.title}\n\n${state.courseOutline.learning_blocks
        .map((block) =>
          `Block ${block.block_number}: ${block.title}\n${block.sub_blocks.map(sub => `  • ${sub}`).join('\n')
          }\n`
        )
        .join('\n')
      }`;

    const blob = new Blob([courseText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${state.courseOutline.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [state.courseOutline]);

  // Start learning - trigger content generation
  const handleStartLearning = useCallback(async () => {
    dispatch({ type: 'START_CONTENT_GENERATION' });

    try {
      const response = await startContentGeneration(state.courseId);

      if (!response.success) {
        throw new Error(response.message || 'Failed to start content generation');
      }
      // ContentGenerationProgress will handle polling and call handleContentReady when done
    } catch (error) {
      dispatch({
        type: 'CONTENT_GENERATION_ERROR',
        payload: { message: error.message }
      });
    }
  }, [state.courseId]);

  // Handle content generation complete
  const handleContentReady = useCallback((bannerUrl) => {
    dispatch({
      type: 'CONTENT_READY',
      payload: { bannerUrl }  // Pass banner URL from ContentGenerationProgress
    });
  }, []);

  // Handle editing the entire course outline
  const handleEditOutline = useCallback(async (prompt) => {
    try {
      const response = await editCourseOutline(state.courseId, prompt);

      if (response.success) {
        dispatch({
          type: 'UPDATE_COURSE_OUTLINE',
          payload: { courseOutline: response.data.course_outline }
        });
      } else {
        throw new Error(response.message || 'Failed to edit course outline');
      }
    } catch (error) {
      // Show error but don't change stage
      alert(error.message);
    }
  }, [state.courseId]);

  // Handle editing a specific block
  const handleEditBlock = useCallback(async (blockIndex, prompt) => {
    try {
      const response = await editBlock(state.courseId, blockIndex, prompt);

      if (response.success) {
        // Update just the specific block in the outline
        const updatedBlocks = [...state.courseOutline.learning_blocks];
        updatedBlocks[blockIndex] = response.data.block;

        dispatch({
          type: 'UPDATE_COURSE_OUTLINE',
          payload: {
            courseOutline: {
              ...state.courseOutline,
              learning_blocks: updatedBlocks
            }
          }
        });
      } else {
        throw new Error(response.message || 'Failed to edit block');
      }
    } catch (error) {
      // Show error but don't change stage
      alert(error.message);
    }
  }, [state.courseId, state.courseOutline]);

  // Handle deleting a block
  const handleDeleteBlock = useCallback(async (blockIndex) => {
    // Confirm deletion
    const block = state.courseOutline.learning_blocks[blockIndex];
    if (!window.confirm(`Are you sure you want to delete "${block.title}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await deleteBlock(state.courseId, blockIndex);

      if (response.success) {
        dispatch({
          type: 'UPDATE_COURSE_OUTLINE',
          payload: { courseOutline: response.data.course_outline }
        });
      } else {
        throw new Error(response.message || 'Failed to delete block');
      }
    } catch (error) {
      alert(error.message);
    }
  }, [state.courseId, state.courseOutline]);

  // Handle deleting a sub-block
  const handleDeleteSubBlock = useCallback(async (blockIndex, subBlockIndex) => {
    // Confirm deletion
    const subBlock = state.courseOutline.learning_blocks[blockIndex].sub_blocks[subBlockIndex];
    if (!window.confirm(`Are you sure you want to delete "${subBlock}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await deleteSubBlock(state.courseId, blockIndex, subBlockIndex);

      if (response.success) {
        // Update just the specific block in the outline
        const updatedBlocks = [...state.courseOutline.learning_blocks];
        updatedBlocks[blockIndex] = response.data.block;

        dispatch({
          type: 'UPDATE_COURSE_OUTLINE',
          payload: {
            courseOutline: {
              ...state.courseOutline,
              learning_blocks: updatedBlocks
            }
          }
        });
      } else {
        throw new Error(response.message || 'Failed to delete sub-block');
      }
    } catch (error) {
      alert(error.message);
    }
  }, [state.courseId, state.courseOutline]);

  // Render appropriate component based on current stage
  const renderCurrentStage = () => {
    switch (state.stage) {
      case 'idle':
        return (
          <>
            {state.validationFeedback && (
              <ValidationFeedback
                feedback={state.validationFeedback}
                resolutions={state.validationResolutions}
                onRetry={handleStartOver}
              />
            )}
            {!state.validationFeedback && (
              <UserInput
                onSubmit={handleStartCourse}
                loading={state.loading}
              />
            )}
          </>
        );

      case 'validating':
        return (
          <ThinkingIndicator
            stage="initial"
            topic={state.topic}
          />
        );

      case 'scoping_questions':
        return (
          <ClarificationForm
            questions={state.questions}
            topic={state.topic}
            onSubmit={handleSubmitClarification}
            onBack={handleStartOver}
            loading={state.loading}
          />
        );

      case 'scope_proposal':
        return (
          <ScopeProposal
            blockTopics={state.proposedScope}
            negotiationRound={state.negotiationRound}
            onApprove={handleApproveScope}
            onReject={handleRejectScope}
            loading={state.loading}
          />
        );

      case 'max_rounds_reached':
        return (
          <GracefulExitMessage
            message={state.gracefulExitMessage}
            onStartOver={handleStartOver}
          />
        );

      case 'planning_course':
        return (
          <ThinkingIndicator
            stage="final"
            topic={state.topic}
            courseId={state.courseId}
            onComplete={handleCoursePlanningComplete}
          />
        );

      case 'completed':
        return (
          <CourseOutline
            courseData={state.courseOutline}
            onStartOver={handleStartOver}
            onDownload={handleDownload}
            onStartLearning={handleStartLearning}
            onEditOutline={handleEditOutline}
            onEditBlock={handleEditBlock}
            onDeleteBlock={handleDeleteBlock}
            onDeleteSubBlock={handleDeleteSubBlock}
          />
        );

      case 'content_generating':
        return (
          <ContentGenerationProgress
            courseId={state.courseId}
            totalBlocks={state.courseOutline?.learning_blocks?.length || 0}
            onComplete={handleContentReady}
          />
        );

      case 'viewing_content':
        return (
          <CourseViewer
            courseId={state.courseId}
            courseOutline={state.courseOutline}
            isTechnicalCourse={state.isTechnical}
            isOwner={true}  // User just created this course, they are the owner
            bannerImageUrl={state.bannerImageUrl}  // Pass banner URL to viewer
          />
        );

      case 'error':
        return (
          <div className="min-h-screen bg-black flex items-center justify-center p-4">
            <div className="w-full max-w-md">
              <Alert
                variant="error"
                className="text-center p-6"
              >
                <div className="flex flex-col items-center space-y-4">
                  <AlertTriangle className="w-12 h-12 text-red-500" />
                  <div>
                    <h3 className="text-lg font-semibold text-red-400 mb-2">
                      Oops! Something went wrong
                    </h3>
                    <p className="text-red-400 mb-4">
                      {state.errorMessage}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={handleRetry}
                      className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Try Again
                    </button>
                    <button
                      onClick={handleStartOver}
                      className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      Start Over
                    </button>
                  </div>
                </div>
              </Alert>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-black text-gray-100 flex flex-col relative overflow-hidden selection:bg-orange-500/30">
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-900/10 via-black to-black"></div>
      </div>
       <div className="w-full relative z-50 p-6 flex justify-between items-center bg-black/50 backdrop-blur-sm border-b border-white/5">
           <div className="flex items-center gap-2 group cursor-pointer" onClick={() => window.location.href = '/dashboard'}>
               <div className="w-6 h-6 bg-white rounded flex items-center justify-center">
                 <span className="text-black font-serif italic text-xs font-bold">D</span>
               </div>
               <span className="text-sm font-bold text-white tracking-tight">DeepCoach</span>
           </div>
           {state.stage !== 'idle' && (
               <button onClick={handleStartOver} className="text-xs font-medium text-gray-500 hover:text-red-400 border border-transparent hover:border-red-900/30 px-3 py-1.5 rounded-full transition-all">
                   End Session
               </button>
           )}
      </div>
      <div className="flex-1 flex flex-col relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         {renderCurrentStage()}
      </div>
    </div>
  );
};

export default CourseGenerator;

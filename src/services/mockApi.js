// src/services/mockApi.js

// Delays to simulate network latency
const DELAY_MS = 800;
const LONG_DELAY_MS = 2000;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MOCK_USER = {
  id: 'user_123',
  email: 'demo@deepcoach.ai',
  name: 'Demo User',
  picture: 'https://ui-avatars.com/api/?name=Demo+User&background=0D8ABC&color=fff'
};

const MOCK_COURSES = [
  {
    course_id: 'course_1',
    user_id: 'user_123',
    topic: 'Advanced Python Design Patterns',
    title: 'Mastering Python Architecture',
    current_stage: 'completed',
    blocks_total: 5,
    blocks_completed: 5,
    is_public: true,
    created_at: '2025-12-15T10:00:00Z'
  },
  {
    course_id: 'course_2',
    user_id: 'user_123',
    topic: 'Introduction to Generative AI',
    title: 'Generative AI Fundamentals',
    current_stage: 'agent_planning',
    blocks_total: 4,
    blocks_completed: 1,
    is_public: false,
    created_at: '2026-01-10T14:30:00Z'
  }
];

const MOCK_SCOPING_DATA = {
  course_1: {
    user_request: 'I want to learn advanced python patterns like singleton, factory, etc.',
    clarifications: [
      { question: 'What is your current experience level?', response: 'Intermediate' },
      { question: 'Do you prefer video or text content?', response: 'Text based with code examples' }
    ]
  }
};

// Session state storage (in-memory for the mock session)
let sessionState = {
  courses: [...MOCK_COURSES],
  activeCourseId: null,
  activeThreadId: null, 
  stage: 'idle' 
};

// --- AUTH ---

export const googleAuth = async (credential) => {
  await delay(DELAY_MS);
  return {
    access_token: 'mock_jwt_token',
    user: MOCK_USER
  };
};

export const requestMagicLinkEmail = async (email) => {
  await delay(DELAY_MS);
  return { message: 'Magic link sent' };
};

export const verifyMagicLinkEmail = async (token) => {
  await delay(DELAY_MS);
  return {
    access_token: 'mock_jwt_token',
    user: MOCK_USER
  };
};

export const getCurrentUser = async () => {
    return MOCK_USER;
};

// --- DASHBOARD ---

export const getDashboard = async () => {
  await delay(DELAY_MS);
  return { courses: sessionState.courses };
};

export const deleteCourse = async (courseId) => {
  await delay(DELAY_MS);
  sessionState.courses = sessionState.courses.filter(c => c.course_id !== courseId);
  return { success: true };
};

export const getCourseScopingData = async (courseId) => {
  await delay(DELAY_MS);
  return MOCK_SCOPING_DATA[courseId] || { user_request: 'Sample request context...' };
};

// --- COURSE GENERATION FLOW ---

export const startScoping = async (topic, timeConstraint) => {
  await delay(LONG_DELAY_MS);
  const newCourseId = `course_${Date.now()}`;
  const threadId = `thread_${Date.now()}`;
  
  sessionState.activeCourseId = newCourseId;
  sessionState.activeThreadId = threadId;
  sessionState.stage = 'scoping_questions'; // Fast forward to questions for demo

  return {
    thread_id: threadId,
    status: 'scoping_questions', 
    questions: [
        "What is your primary goal for this course?",
        "Who is the target audience?",
        "Do you have any specific technologies you want to focus on?"
    ]
  };
};

export const submitClarification = async (threadId, answers) => {
  await delay(LONG_DELAY_MS);
  // Simulate moving to proposal after answers
  sessionState.stage = 'scope_proposal';
  
  return {
    status: 'scope_proposal',
    proposed_scope: {
        title: "Custom AI Course Plan",
        description: "A tailored curriculum based on your inputs.",
        modules: ["Module 1: Foundations", "Module 2: Advanced Concepts", "Module 3: Project"]
    }
  };
};

export const editCourseOutline = async (threadId, feedback) => {
    await delay(LONG_DELAY_MS);
    return {
        status: 'scope_proposal',
         proposed_scope: {
            title: "Custom AI Course Plan (Revised)",
            description: "A tailored curriculum based on your inputs. Updated with feedback.",
            modules: ["Module 1: Foundations", "Module 2: Advanced Concepts", "Module 3: Project", "Module 4: Bonus"]
        },
        negotiation_round: 2
    };
};


export const approveScope = async (threadId) => {
    await delay(DELAY_MS);
    // Move to planning
    const newCourse = {
        course_id: sessionState.activeCourseId,
        user_id: MOCK_USER.id,
        topic: "New Generated Course",
        title: "AI Generated Course",
        current_stage: 'agent_planning',
        blocks_total: 5,
        blocks_completed: 0,
        created_at: new Date().toISOString()
    };
    sessionState.courses.unshift(newCourse);

    return {
        course_id: sessionState.activeCourseId,
        scoping_output: "Finalized scope data..."
    };
};

export const startCoursePlanning = async (courseId, scopingOutput) => {
    await delay(DELAY_MS);
    return { success: true };
};

export const getCourseStatus = async (courseId) => {
    await delay(500); // Fast poling
    // Return mock status based on implicit state or random progression for demo
    // For now, let's just say if we are in planning, we move to completed
    
    // In a real mock, we'd use a state machine. 
    // For this UI demo, responding with 'completed' or 'generating' is key.
    
    return {
        status: 'completed', // Jump to completed for immediate satisfaction in demo? 
                             // Or 'content_generation' if we want to show progress
        blocks_completed: 2,
        blocks_total: 5,
        current_block_title: "Generating Module 2...",
        outline: {
            title: "AI Generated Course",
            blocks: [
                { id: 1, title: "Introduction", status: "completed" },
                { id: 2, title: "Core Concepts", status: "generating" },
                { id: 3, title: "Advanced Topics", status: "pending" }
            ]
        }
    };
};

export const startContentGeneration = async (courseId) => {
    await delay(DELAY_MS);
    return { success: true };
};

export const getCourseContent = async (courseId) => {
    await delay(DELAY_MS);
    return {
        id: courseId,
        title: "AI Generated Course",
        sub_blocks: [
            {
                id: "sb_1",
                title: "Introduction",
                content: "# Welcome to your course\n\nThis is AI generated content."
            }
        ]
    };
};

export const getContentStatus = async (courseId) => {
    return {
        blocks: {
            '1': { status: 'completed', title: 'Introduction', has_content: true },
            '2': { status: 'generating', title: 'Core Concepts', has_content: false }
        },
        completed_blocks: 1,
        total_blocks: 2
    };
};

export const getBlockContent = async (courseId, blockNumber) => {
    return {
        block: {
            block_number: blockNumber,
            title: blockNumber === 1 ? "Pattern Fundamentals" : "Creational Patterns",
            description: "Deep dive into Python architecture patterns.",
            sub_blocks: [
                {
                    title: "Overview",
                    content: `
# Comprehensive Guide to Python Architecture

## Key Concepts in Design Patterns
Design patterns are typical solutions to common problems in software design. Each pattern is like a blueprint that you can customize to solve a particular design problem in your code.

### Important Takeaways
- **Patterns are not algorithms**: They are higher-level descriptions of a solution.
- **Language Independence**: Patterns can be implemented in almost any object-oriented language.

## Practical Strategy for Implementation
When implementing a pattern, start by analyzing the problem domain. Don't rush into coding.

1. **Identify the problem**: Understand what you are trying to solve.
2. **Select the pattern**: Choose the pattern that best fits the problem.
3. **Adapt it**: Modify the pattern to fit your specific constraints.

## Common Mistakes to Avoid
Many developers try to force a pattern where it doesn't fit. This is often called "Patternitis".

> "If all you have is a hammer, everything looks like a nail."

**Warning**: Over-engineering can lead to complex, unmaintainable code.

## Example: The Singleton Pattern
Here is a Python example of a thread-safe Singleton.

\`\`\`python
import threading

class Singleton:
    _instance = None
    _lock = threading.Lock()

    def __new__(cls):
        with cls._lock:
            if cls._instance is None:
                cls._instance = super().__new__(cls)
        return cls._instance
\`\`\`
                    `
                },
                {
                    title: "History",
                    content: "## A Brief History\n\nFrom Turing to transformers..."
                }
            ],
            quiz: {
                questions: [
                    {
                        question: "What is AI?",
                        options: ["Artificial Intelligence", "Apple Inc", "Alien Invasion", "All Imports"],
                        correct_answer: 0
                    }
                ]
            }
        },
        is_generating: blockNumber === 2
    };
};


export const getCourse = async (courseId) => {
    await delay(DELAY_MS);
    return {
        course_id: courseId,
        title: "Advanced Python Design Patterns",
        topic: "Python Architecture",
        course_outline: {
            title: "Mastering Python Architecture",
            learning_blocks: [
                {
                    block_number: 1,
                    title: "Pattern Fundamentals",
                    sub_blocks: ["Overview", "History"],
                    preview: "Introduction to design patterns in Python."
                },
                {
                    block_number: 2,
                    title: "Creational Patterns",
                    sub_blocks: ["Singleton", "Factory"],
                    preview: "Deep dive into object creation."
                }
            ]
        }
    };
};

// Placeholder exports for other used functions
export const updateBlock = async () => ({});
export const deleteBlock = async () => ({});
export const deleteSubBlock = async () => ({});
export const updateSubBlock = async () => ({});
export const editBlock = async () => ({});
export const generateMoreContent = async () => ({});

export const submitQuiz = async (courseId, blockNumber, answers) => {
    await delay(DELAY_MS);
    return {
        score: 100,
        explanations: ["Correct!", "Correct!", "Correct!"],
        passed: true
    };
};

export const askCoach = async (payload) => {
    await delay(DELAY_MS);
    return {
        answer: "That's a great question! Based on the context, this concept refers to utilizing design patterns to solve recurring architectural problems."
    };
};

export const generateExercise = async (courseId, blockNumber) => {
    await delay(DELAY_MS);
    return {
        problem_description: "Implement a Factory method that creates different types of animals.",
        starter_code: "class Animal:\n    pass\n\nclass Dog(Animal):\n    pass\n\nclass Cat(Animal):\n    pass\n\ndef create_animal(type):\n    # Your code here\n    pass"
    };
};

export const evaluateCode = async (courseId, blockNumber, code) => {
    await delay(LONG_DELAY_MS);
    return {
        feedback: "Great job! Your implementation correctly handles the object creation logic.",
        strengths: ["Clean code", "Correct usage of inheritance"],
        improvements: ["Add error handling for unknown types"],
        passed: true
    };
};

export const uploadAttachment = async () => {
    await delay(DELAY_MS);
    return {
        url: "https://via.placeholder.com/300",
        markdown: "![Uploaded Image](https://via.placeholder.com/300)"
    };
};

export const listAttachments = async () => [];
export const deleteAttachment = async () => ({ success: true });
export const editSubBlockContent = async () => ({ success: true });


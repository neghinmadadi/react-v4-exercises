// Helper function to generate unique IDs
export const generateId = () =>
  `q${Date.now()}${Math.random().toString(36).substring(2, 11)}`;

// Question type constants
export const QUESTION_TYPES = {
  TEXT: 'text',
  MULTIPLE_CHOICE: 'multiple-choice',
  YES_NO: 'yes-no',
  RATING: 'rating',
};

// Question type display labels
export const QUESTION_TYPE_LABELS = {
  [QUESTION_TYPES.TEXT]: 'Text Question',
  [QUESTION_TYPES.MULTIPLE_CHOICE]: 'Multiple Choice',
  [QUESTION_TYPES.YES_NO]: 'Yes/No',
  [QUESTION_TYPES.RATING]: 'Rating',
};

// Default question options for multiple choice
export const DEFAULT_MULTIPLE_CHOICE_OPTIONS = ['Option A'];

// Factory function to create new questions
//https://javascript.plainenglish.io/chapter-51-mastering-factory-functions-in-javascript-the-ultimate-guide-379bc2006895
const createNewQuestion = (payload, questionsLength) => ({
  id: generateId(),
  type: payload.type || QUESTION_TYPES.TEXT,
  question: payload.question || 'New Question',
  required: true,
  order: questionsLength,
  options:
    payload.options ||
    (payload.type === QUESTION_TYPES.MULTIPLE_CHOICE
      ? DEFAULT_MULTIPLE_CHOICE_OPTIONS
      : []),
});

export const SURVEY_ACTIONS = {
  ADD_QUESTION: 'ADD_QUESTION',
  ADD_OPTION: 'ADD_OPTION',
  SET_EDITING_QUESTION: 'SET_EDITING_QUESTION',
  UPDATE_SURVEY_TITLE: 'UPDATE_SURVEY_TITLE',
  TOGGLE_PREVIEW_MODE: 'TOGGLE_PREVIEW_MODE',
  UPDATE_QUESTION_TEXT: 'UPDATE_QUESTION_TEXT',
  DELETE_QUESTION: 'DELETE_QUESTION',
  ADD_OPTION_TO_QUESTION: 'ADD_OPTION_TO_QUESTION',
  UPDATE_OPTION_TEXT: 'UPDATE_OPTION_TEXT',
  DELETE_OPTION_FROM_QUESTION: 'DELETE_OPTION_FROM_QUESTION',
};

export function surveyReducer(state, action) {
  console.log('Previous State: ', state);
  console.log('Dispatch: ', action);
  switch (action.type) {
    // ===== MVP ACTIONS (ALREADY WORKING) =====

    case 'ADD_QUESTION': {
      const nextState = {
        ...state,
        questions: [
          ...state.questions,
          createNewQuestion(action.payload, state.questions.length),
        ],
        survey: {
          ...state.survey,
          lastModified: new Date().toISOString().split('T')[0],
        },
      };
      return nextState;
    }

    case 'ADD_OPTION':
      return {
        ...state,
        questions: state.questions.map((q) =>
          q.id === action.payload.questionId
            ? { ...q, options: [...q.options, action.payload.option] }
            : q
        ),
      };

    case 'SET_EDITING_QUESTION':
      return {
        ...state,
        ui: {
          ...state.ui,
          editingQuestionId: action.payload.questionId,
        },
      };

    case 'UPDATE_SURVEY_TITLE':
      return {
        ...state,
        survey: {
          ...state.survey,
          title: action.payload.title,
          lastModified: new Date().toISOString().split('T')[0],
        },
      };

    case 'TOGGLE_PREVIEW_MODE':
      return {
        ...state,
        ui: {
          ...state.ui,
          isPreviewMode: !state.ui.isPreviewMode,
          editingQuestionId: null, // Clear editing when switching modes
        },
      };
    // ===== END MVP ACTIONS =========
    // ===== STUDENT IMPLEMENTATION TASKS =====

    case 'UPDATE_QUESTION_TEXT': {
      const nextState = {
        ...state,
        questions: state.questions.map((question) =>
          question.id === action.payload.id
            ? { ...question, question: action.payload.newText }
            : question
        ),
      };
      return nextState;
    }

    case 'DELETE_QUESTION': {
      const nextState = {
        ...state,
        questions: state.questions.filter(
          (question) => question.id !== action.payload.id
        ),
        ui: {
          ...state.ui,
          editingQuestionId:
            state.ui.editingQuestionId === action.payload.id
              ? null
              : state.ui.editingQuestionId,
        },
      };
      return nextState;
    }

    case 'ADD_OPTION_TO_QUESTION': {
      const nextState = {
        ...state,
        questions: state.questions.map((question) =>
          question.id === action.payload.questionId &&
          question.type === QUESTION_TYPES.MULTIPLE_CHOICE
            ? {
                ...question,
                options: [...question.options, action.payload.optionText],
              }
            : question
        ),
      };
      return nextState;
    }

    case 'UPDATE_OPTION_TEXT': {
      const nextState = {
        ...state,
        questions: state.questions.map((question) =>
          question.id === action.payload.questionId
            ? {
                ...question,
                options: question.options.map((option, index) =>
                  index === action.payload.optionIndex
                    ? action.payload.newText
                    : option
                ),
              }
            : question
        ),
      };
      return nextState;
    }

    case 'DELETE_OPTION_FROM_QUESTION': {
      const nextState = {
        ...state,
        questions: state.questions.map((question) => {
          if (question.id !== action.payload.questionId) return question;

          const canDelete =
            question.type !== QUESTION_TYPES.MULTIPLE_CHOICE ||
            question.options.length > 2;
          if (!canDelete) return question;

          return {
            ...question,
            options: question.options.filter(
              (option, index) => index !== action.payload.optionIndex
            ),
          };
        }),
      };
      return nextState;
    }

    default:
      return state;
  }
}

import { useContext, useState } from 'react';
import { SurveyContext } from '../SurveyContext';
import { QUESTION_TYPES, SURVEY_ACTIONS } from '../surveyReducer';
import styles from '../StudentWork.module.css';
import OptionItem from './OptionItem';

export function QuestionItem({ question }) {
  const [workingText, setWorkingText] = useState(question.question);
  const { state, dispatch } = useContext(SurveyContext);

  const isEditing = state.ui.editingQuestionId === question.id;

  // Helper function to convert type to title case
  const formatQuestionType = (type) => {
    return type
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join('-');
  };

  const handleEdit = () => {
    setWorkingText(question.question);
    dispatch({
      type: SURVEY_ACTIONS.SET_EDITING_QUESTION,
      payload: { questionId: question.id },
    });
  };

  const handleSave = (event) => {
    event.preventDefault();
    // return if input field is empty
    if (!workingText.trim()) return;
    dispatch({
      type: SURVEY_ACTIONS.UPDATE_QUESTION_TEXT,
      payload: {
        id: question.id,
        newText: workingText.trim(),
      },
    });
    // exit edit mode
    dispatch({
      type: SURVEY_ACTIONS.SET_EDITING_QUESTION,
      payload: { questionId: null },
    });
  };

  const handleCancel = () => {
    setWorkingText(question.question);
    dispatch({
      type: SURVEY_ACTIONS.SET_EDITING_QUESTION,
      payload: { questionId: null },
    });
  };

  const handleDelete = () => {
    const isDeletingConfirmed = window.confirm(
      'Are you sure you want to delete this question?'
    );

    if (isDeletingConfirmed) {
      dispatch({
        type: SURVEY_ACTIONS.DELETE_QUESTION,
        payload: { id: question.id },
      });
    }
  };

  const handleAddingOption = () => {
    const newOption = prompt('Enter a new option:');

    if (newOption?.trim()) {
      dispatch({
        type: SURVEY_ACTIONS.ADD_OPTION_TO_QUESTION,
        payload: {
          questionId: question.id,
          optionText: newOption.trim(),
        },
      });
    }
  };

  return (
    <div className={styles['question-item']}>
      <div className={styles['question-header']}>
        <span className={styles['question-type']}>
          Question Type: {formatQuestionType(question.type)}
        </span>
        <div className={styles['question-actions']}>
          <button
            className={styles['edit-btn']}
            onClick={isEditing ? handleCancel : handleEdit}
          >
            {isEditing ? 'Cancel' : 'Edit'}
          </button>

          <button
            className={styles['delete-btn']}
            type="button"
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>

      <div className={styles['question-content']}>
        {isEditing ? (
          <form onSubmit={handleSave}>
            <input
              type="text"
              className={styles['question-input']}
              aria-label="Question text"
              value={workingText}
              onChange={(event) => setWorkingText(event.target.value)}
            />
            <button className={styles['save-btn']} type="submit">
              Save
            </button>
            <button
              className={styles['cancel-btn']}
              type="button"
              onClick={handleCancel}
            >
              Cancel
            </button>
          </form>
        ) : (
          <h3>{question.question}</h3>
        )}
      </div>

      {question.type === QUESTION_TYPES.MULTIPLE_CHOICE && (
        <div className={styles['options-section']}>
          <h4>Answer Options:</h4>
          <ul>
            {isEditing
              ? question.options.map((option, index) => (
                  <OptionItem
                    key={`${index}-${option}`}
                    questionId={question.id}
                    option={option}
                    optionIndex={index}
                    canDelete={question.options.length > 2}
                  />
                ))
              : question.options.map((option, index) => (
                  <li key={index} className={styles['option-item']}>
                    <span className={styles['option-text']}>{option}</span>
                  </li>
                ))}
          </ul>

          {isEditing && (
            <button
              type="button"
              className={styles['add-option-btn']}
              onClick={handleAddingOption}
            >
              + Add Option
            </button>
          )}
        </div>
      )}
    </div>
  );
}

import { useContext, useState } from 'react';
import { SurveyContext } from '../SurveyContext.jsx';
import { SURVEY_ACTIONS } from '../surveyReducer.js';
import styles from '../StudentWork.module.css';

function OptionItem({ questionId, option, optionIndex, canDelete }) {
  const [workingText, setWorkingText] = useState(option);
  const { dispatch } = useContext(SurveyContext);

  const handleSave = (event) => {
    event.preventDefault();
    // return if input field is empty
    if (!workingText.trim()) return;
    dispatch({
      type: SURVEY_ACTIONS.UPDATE_OPTION_TEXT,
      payload: {
        questionId,
        optionIndex,
        newText: workingText.trim(),
      },
    });
  };

  const handleDelete = () => {
    dispatch({
      type: SURVEY_ACTIONS.DELETE_OPTION_FROM_QUESTION,
      payload: {
        questionId,
        optionIndex,
      },
    });
  };

  return (
    <li className={styles['option-item']}>
      <form onSubmit={handleSave}>
        <input
          type="text"
          aria-label="Option"
          className={styles['option-input-row']}
          value={workingText}
          onChange={(event) => setWorkingText(event.target.value)}
        />
        <button className={styles['option-save-btn']} type="submit">
          Save
        </button>
        <button
          className={styles['option-delete-btn']}
          type="button"
          onClick={handleDelete}
          disabled={!canDelete}
        >
          Delete
        </button>
      </form>
    </li>
  );
}

export default OptionItem;

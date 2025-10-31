import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { tickSecond } from '../features/session/sessionSlice';
import { RootState } from '../app/store';

export default function useSessionTimer() {
  const dispatch = useDispatch();
  const activeRecipeId = useSelector((state: RootState) => state.session.activeRecipeId);
  const session = useSelector(
    (state: RootState) => activeRecipeId ? state.session.byRecipeId[activeRecipeId] : null
  );

  useEffect(() => {
    if (!session?.isRunning) return;

    const interval = setInterval(() => {
      dispatch(tickSecond());
    }, 1000);

    return () => clearInterval(interval);
  }, [dispatch, session?.isRunning]);
}

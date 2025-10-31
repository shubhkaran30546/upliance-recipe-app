import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../app/store';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  pauseSession,
  resumeSession,
  endSession,
  nextStep
} from '../features/session/sessionSlice';
import { Box, Typography, IconButton, LinearProgress, Paper } from '@mui/material';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import { useEffect } from 'react';
import { tickSecond } from '../features/session/sessionSlice';

export default function MiniPlayer() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const activeRecipeId = useSelector((state: RootState) => state.session.activeRecipeId);
  const session = useSelector((state: RootState) =>
    activeRecipeId ? state.session.byRecipeId[activeRecipeId] : null
  );
  const recipe = useSelector((state: RootState) =>
    state.recipes.data.find(r => r.id === activeRecipeId)
  );
  useEffect(() => {
    if (!session?.isRunning) return;
  
    const interval = setInterval(() => {
      dispatch(tickSecond());
    }, 1000);
  
    return () => clearInterval(interval);
  }, [dispatch, session?.isRunning]);

  if (!activeRecipeId || !session || !recipe) return null;

  // Hide if already on the cooking page of active recipe
  if (location.pathname === `/cook/${activeRecipeId}`) return null;

  // const step = recipe.steps[session.currentStepIndex];

  const overallDurationSec = recipe.steps.reduce((sum, s) => sum + s.durationMinutes * 60, 0);
  const elapsedSec = overallDurationSec - session.overallRemainingSec;
  const progressPercent = Math.round((elapsedSec / overallDurationSec) * 100);

  const handlePauseResume = (e: React.MouseEvent) => {
    e.stopPropagation();
    session.isRunning ? dispatch(pauseSession()) : dispatch(resumeSession());
  };

  const handleStop = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (session.currentStepIndex === recipe.steps.length - 1) {
      dispatch(endSession());
    } else {
      const nextStepObj = recipe.steps[session.currentStepIndex + 1];
      const nextStepDurationSec = nextStepObj.durationMinutes * 60;
      const remainingTotalSec = recipe.steps
        .slice(session.currentStepIndex + 1)
        .reduce((sum, s) => sum + s.durationMinutes * 60, 0);

      dispatch(nextStep({ nextStepDurationSec, totalDurationSec: remainingTotalSec }));
    }
  };
  

  return (
    <Paper
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        bgcolor: 'primary.dark',
        color: 'white',
        p: 1,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        zIndex: 2000,
      }}
      onClick={() => navigate(`/cook/${activeRecipeId}`)}
    >
      <Box sx={{ flexGrow: 1 }}>
        <Typography variant="body2">
          {recipe.title} · Step {session.currentStepIndex + 1} / {recipe.steps.length}
        </Typography>
        <LinearProgress variant="determinate" value={progressPercent} />
      </Box>

      <IconButton color="inherit" onClick={handlePauseResume}>
        {session.isRunning ? <PauseIcon /> : <PlayArrowIcon />}
      </IconButton>

      <IconButton color="inherit" onClick={handleStop}>
        <StopIcon />
      </IconButton>
    </Paper>
  );
}

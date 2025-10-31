import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../app/store';
import {
  startSession,
  pauseSession,
  resumeSession,
  endSession,
  nextStep
} from '../features/session/sessionSlice';
import { toggleFavorite } from '../features/recipes/recipesSlice';
import useSessionTimer from '../hooks/useSessionTimer';
import {
  Button,
  Typography,
  Box,
  CircularProgress,
  LinearProgress,
  Chip,
  IconButton,
  Divider
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';

export default function CookPage() {
  useSessionTimer();

  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const recipe = useSelector((state: RootState) =>
    state.recipes.data.find(r => r.id === id)
  );

  const session = useSelector((state: RootState) =>
    id ? state.session.byRecipeId[id] : null
  );

  useEffect(() => {
    if (!id || !recipe) return;

    if (!session) {
      const totalDurationSec = recipe.steps.reduce(
        (sum, s) => sum + s.durationMinutes * 60, 0);
      const stepDurationSec = recipe.steps[0].durationMinutes * 60;

      dispatch(startSession({ recipeId: recipe.id, totalDurationSec, stepDurationSec }));
    }
  }, [dispatch, id, recipe, session]);

  const activeRecipeId = useSelector((state: RootState) => state.session.activeRecipeId);

  useEffect(() => {
    if (!recipe) return;

    //  If no active session globally → user just opened recipe
    if (!activeRecipeId) return;

    // Now handle actual session ending
    if (!session) {
      alert('Cooking session completed!');
      navigate('/recipes');
    }
  }, [session, navigate, recipe, activeRecipeId]);

  

  if (!recipe || !session) {
    return <Typography>Loading...</Typography>;
  }

  const step = recipe.steps[session.currentStepIndex];

  const stepElapsedSec =
    step.durationMinutes * 60 - session.stepRemainingSec;
  const stepProgressPercent =
    Math.round((stepElapsedSec / (step.durationMinutes * 60)) * 100);

  const totalDurationSec =
    recipe.steps.reduce((sum, s) => sum + s.durationMinutes * 60, 0);
  const overallElapsedSec = totalDurationSec - session.overallRemainingSec;
  const overallProgressPercent =
    Math.round((overallElapsedSec / totalDurationSec) * 100);

  const handlePauseResume = () => {
    session.isRunning ? dispatch(pauseSession()) : dispatch(resumeSession());
  };

  const handleStop = () => {
    if (session.currentStepIndex === recipe.steps.length - 1) {
      dispatch(endSession());
      navigate('/recipes');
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
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>{recipe.title}</Typography>

        <IconButton onClick={() => dispatch(toggleFavorite(recipe.id))}>
          {recipe.isFavorite
            ? <StarIcon color="warning" />
            : <StarBorderIcon />}
        </IconButton>
      </Box>

      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
        Difficulty: <Chip label={recipe.difficulty} size="small" /> · Total: {Math.round(totalDurationSec / 60)} min
      </Typography>

      <Divider sx={{ mb: 3 }} />

      {/* Step Progress */}
      <Typography variant="h6" sx={{ mb: 1 }}>
        Step {session.currentStepIndex + 1} of {recipe.steps.length}
      </Typography>

      <Box sx={{ textAlign: 'center', my: 3 }}>
        <CircularProgress variant="determinate" size={120} value={stepProgressPercent} />
        <Typography sx={{ mt: 2, fontSize: 18, fontWeight: 'bold' }}>
          {Math.floor(session.stepRemainingSec / 60)}m {session.stepRemainingSec % 60}s
        </Typography>
      </Box>

      {/* Description */}
      <Typography variant="h6" sx={{ mb: 1 }}>{step.description}</Typography>

      {/* Ingredient chips or Cooking Settings */}
      {step.type === 'instruction' && step.ingredientIds && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          {step.ingredientIds.map(id => {
            const ing = recipe.ingredients.find(i => i.id === id);
            return ing ? <Chip key={id} label={ing.name} /> : null;
          })}
        </Box>
      )}

      {step.type === 'cooking' && step.cookingSettings && (
        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
          <Chip label={`Temp: ${step.cookingSettings.temperature}°C`} color="primary" />
          <Chip label={`Speed: ${step.cookingSettings.speed}`} color="primary" />
        </Box>
      )}

      {/* Overall Progress */}
      <LinearProgress variant="determinate" value={overallProgressPercent} sx={{ my: 4 }} />

      {/* Timeline */}
      <Box sx={{ mt: 2 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>Timeline</Typography>
        {recipe.steps.map((s, idx: number) => {
          const status =
            idx < session.currentStepIndex
              ? 'completed'
              : idx === session.currentStepIndex
                ? 'current'
                : 'upcoming';

          return (
            <Box
              key={s.id}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                p: 1,
                borderRadius: 1,
                mb: 1,
                bgcolor:
                  status === 'completed'
                    ? 'success.light'
                    : status === 'current'
                      ? 'primary.light'
                      : 'grey.200'
              }}
            >
              <Typography>{s.description}</Typography>
              <Typography>{s.durationMinutes}m</Typography>
            </Box>
          );
        })}
      </Box>

      {/* Controls */}
      <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
        <Button
          variant="outlined"
          onClick={handlePauseResume}
          sx={{ flexGrow: 1 }}
        >
          {session.isRunning ? 'Pause' : 'Resume'}
        </Button>
        <Button
          variant="contained"
          onClick={handleStop}
          color="error"
          sx={{ flexGrow: 1 }}
        >STOP</Button>
      </Box>
    </Box>
  );
}

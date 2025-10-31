import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type SessionData = {
  currentStepIndex: number;
  isRunning: boolean;
  stepRemainingSec: number;
  overallRemainingSec: number;
  lastTickTs?: number;
};

export type SessionState = {
  activeRecipeId: string | null;
  byRecipeId: Record<string, SessionData>;
};

const initialState: SessionState = {
  activeRecipeId: null,
  byRecipeId: {},
};

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    startSession: (
      state,
      action: PayloadAction<{ recipeId: string; totalDurationSec: number; stepDurationSec: number }>
    ) => {
      const { recipeId, totalDurationSec, stepDurationSec } = action.payload;

      state.activeRecipeId = recipeId;
      state.byRecipeId[recipeId] = {
        currentStepIndex: 0,
        isRunning: true,
        stepRemainingSec: stepDurationSec,
        overallRemainingSec: totalDurationSec,
        lastTickTs: Date.now(),
      };
    },

    pauseSession: (state) => {
      const activeId = state.activeRecipeId;
      if (!activeId) return;
      const session = state.byRecipeId[activeId];
      session.isRunning = false;
    },

    resumeSession: (state) => {
      const activeId = state.activeRecipeId;
      if (!activeId) return;
      const session = state.byRecipeId[activeId];
      session.isRunning = true;
      session.lastTickTs = Date.now();
    },

    tickSecond: (state) => {
      const activeId = state.activeRecipeId;
      if (!activeId) return;
      const session = state.byRecipeId[activeId];
    
      if (!session.isRunning || session.stepRemainingSec <= 0) return;
    
      const now = Date.now();
      const deltaSec = Math.floor((now - (session.lastTickTs ?? now)) / 1000);
      if (deltaSec <= 0) return;
      session.lastTickTs = now;
    
      session.stepRemainingSec -= deltaSec;
      session.overallRemainingSec -= deltaSec;
    
      // ✅ Auto Advance Logic
      if (session.stepRemainingSec <= 0) {
        const nextStepIndex = session.currentStepIndex + 1;
    
        if (nextStepIndex >= Object.keys(state.byRecipeId).length) {
          // ✅ Final step ended
          delete state.byRecipeId[activeId];
          state.activeRecipeId = null;
          return;
        }
    
        const recipe = (state as any).recipes?.data?.find((r: any) => r.id === activeId);
        if (!recipe) return;
    
        const nextStep = recipe.steps[nextStepIndex];
        const remainingTotalSec = recipe.steps
          .slice(nextStepIndex)
          .reduce((sum: number, s: any) => sum + s.durationMinutes * 60, 0);
    
        session.currentStepIndex = nextStepIndex;
        session.stepRemainingSec = nextStep.durationMinutes * 60;
        session.overallRemainingSec = remainingTotalSec;
        session.isRunning = true;
        session.lastTickTs = Date.now();
      }
      
    },
    

    nextStep: (state, action: PayloadAction<{ totalDurationSec: number; nextStepDurationSec: number }>) => {
      const activeId = state.activeRecipeId;
      if (!activeId) return;
      const session = state.byRecipeId[activeId];

      session.currentStepIndex += 1;
      session.stepRemainingSec = action.payload.nextStepDurationSec;
      session.overallRemainingSec = action.payload.totalDurationSec;
      session.isRunning = true;
      session.lastTickTs = Date.now();
    },

    endSession: (state) => {
      const activeId = state.activeRecipeId;
      if (!activeId) return;
      delete state.byRecipeId[activeId];
      state.activeRecipeId = null;
    },
  }
});

export const {
  startSession,
  pauseSession,
  resumeSession,
  tickSecond,
  nextStep,
  endSession
} = sessionSlice.actions;

export default sessionSlice.reducer;

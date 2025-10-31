import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { nanoid } from 'nanoid';
import { Recipe } from '../../types/recipe';
import { loadRecipes, saveRecipes } from '../../utils/localStorage';

type RecipesState = {
  data: Recipe[];
};

const initialState: RecipesState = {
  data: loadRecipes(),
};

const recipesSlice = createSlice({
  name: 'recipes',
  initialState,
  reducers: {
    addRecipe: (state, action: PayloadAction<Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>>) => {
      const newRecipe: Recipe = {
        ...action.payload,
        id: nanoid(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      state.data.push(newRecipe);
      saveRecipes(state.data);
    },

    updateRecipe: (state, action: PayloadAction<Recipe>) => {
      const index = state.data.findIndex(r => r.id === action.payload.id);
      if (index !== -1) {
        state.data[index] = {
          ...action.payload,
          updatedAt: new Date().toISOString(),
        };
        saveRecipes(state.data);
      }
    },

    toggleFavorite: (state, action: PayloadAction<string>) => {
      const recipe = state.data.find(r => r.id === action.payload);
      if (recipe) {
        recipe.isFavorite = !recipe.isFavorite;
        saveRecipes(state.data);
      }
    },
  },
});

export const { addRecipe, updateRecipe, toggleFavorite } = recipesSlice.actions;
export default recipesSlice.reducer;

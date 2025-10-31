import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addRecipe } from '../features/recipes/recipesSlice';
import { Recipe, Ingredient, RecipeStep, Difficulty } from '../types/recipe';
import { TextField, Button, MenuItem, Typography, Divider, Box } from '@mui/material';
import RecipeForm from '../components/RecipeForm';
import { showSnackbar } from '../features/snackbar/snackbarSlice';

export default function CreateRecipe() {
  const dispatch = useDispatch();
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [steps, setSteps] = useState<RecipeStep[]>([]);

  const handleSubmit = () => {
    if (title.trim().length < 3) {
        dispatch(showSnackbar({ message: 'Title must be at least 3 characters', severity: 'error' }));

      return;
    }
    if (ingredients.length === 0) {
      dispatch(showSnackbar({ message: 'Add at least 1 ingredient', severity: 'error' }));

      return;
    }
    if (steps.length === 0) {
      dispatch(showSnackbar({ message: 'Add at least 1 step', severity: 'error' }));

      return;
    }
  
    const recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'> = {
      title: title.trim(),
      difficulty,
      ingredients,
      steps,
    };
  
    dispatch(addRecipe(recipe));
    dispatch(showSnackbar({ message: 'Recipe saved', severity: 'success' }));

  };
  

  return (
    <div>
      <Box sx={{ pb: 10 }}> {/* ✅ Add bottom spacing */}
      <Typography variant="h4" sx={{ mb: 2 }}>Create Recipe</Typography>

      <TextField
        fullWidth
        label="Title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        sx={{ mb: 2 }}
      />

      <TextField
        select
        fullWidth
        label="Difficulty"
        value={difficulty}
        onChange={e => setDifficulty(e.target.value as Difficulty)}
        sx={{ mb: 3 }}
      >
        <MenuItem value="Easy">Easy</MenuItem>
        <MenuItem value="Medium">Medium</MenuItem>
        <MenuItem value="Hard">Hard</MenuItem>
      </TextField>

      <Divider sx={{ my: 3 }} />
      <RecipeForm
        ingredients={ingredients}
        setIngredients={setIngredients}
        steps={steps}
        setSteps={setSteps}
      />

      <Button
        variant="contained"
        fullWidth
        sx={{ mt: 4 }}
        onClick={handleSubmit}
      >
        Save Recipe
      </Button>
      </Box>
    </div>
  );
}

import React, { useState } from 'react';
import { Ingredient, RecipeStep } from '../types/recipe';
import { nanoid } from 'nanoid';
import {
  TextField, Button, Typography, Box, Chip, Divider
} from '@mui/material';
import StepEditor from './StepEditor';

type Props = {
  ingredients: Ingredient[];
  setIngredients: React.Dispatch<React.SetStateAction<Ingredient[]>>;
  steps: RecipeStep[];
  setSteps: React.Dispatch<React.SetStateAction<RecipeStep[]>>;
};

export default function RecipeForm({
  ingredients,
  setIngredients,
  steps,
  setSteps,
}: Props) {
  const [ingredientName, setIngredientName] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [unit, setUnit] = useState('g');

  const addIngredient = () => {
    if (!ingredientName || quantity <= 0) return;
    setIngredients([
      ...ingredients,
      { id: nanoid(), name: ingredientName, quantity, unit },
    ]);
    setIngredientName('');
    setQuantity(0);
  };

  const removeIngredient = (id: string) => {
    setIngredients(ingredients.filter(i => i.id !== id));
  };

  return (
    <div>
      <Typography variant="h6">Ingredients</Typography>

      <Box sx={{ display: 'flex', gap: 1, my: 2 }}>
        <TextField
          label="Name"
          value={ingredientName}
          onChange={e => setIngredientName(e.target.value)}
        />
        <TextField
          label="Qty"
          type="number"
          value={quantity}
          onChange={e => setQuantity(Number(e.target.value))}
          sx={{ width: 90 }}
        />
        <TextField
          label="Unit"
          value={unit}
          onChange={e => setUnit(e.target.value)}
          sx={{ width: 90 }}
        />
        <Button variant="contained" onClick={addIngredient}>Add</Button>
      </Box>

      <Box sx={{ mb: 3, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {ingredients.map(ing => (
          <Chip
            key={ing.id}
            label={`${ing.name} (${ing.quantity}${ing.unit})`}
            onDelete={() => removeIngredient(ing.id)}
          />
        ))}
      </Box>

      <Divider sx={{ my: 2 }} />

      <StepEditor
        steps={steps}
        setSteps={setSteps}
        ingredients={ingredients}
      />
    </div>
  );
}

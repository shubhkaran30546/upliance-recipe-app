import React, { useState } from 'react';
import { RecipeStep, Ingredient } from '../types/recipe';
import { nanoid } from 'nanoid';
import {
  Box, Button, TextField, Typography, MenuItem, Chip
} from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import DeleteIcon from '@mui/icons-material/Delete';
import { IconButton } from '@mui/material';

type Props = {
  steps: RecipeStep[];
  setSteps: React.Dispatch<React.SetStateAction<RecipeStep[]>>;
  ingredients: Ingredient[];
};

export default function StepEditor({ steps, setSteps, ingredients }: Props) {
  const [description, setDescription] = useState('');
  // const [type, setType] = useState<'cooking' | 'instruction'>('instruction');
  type StepType = 'cooking' | 'instruction';
const [type, setType] = useState<StepType>('instruction');
  const [durationMinutes, setDurationMinutes] = useState(1);
  const [temperature, setTemperature] = useState(40);
  const [speed, setSpeed] = useState(1);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  

  const addStep = () => {
    if (!description.trim()) {
      alert('Step description required');
      return;
    }
  
    if (durationMinutes <= 0) {
      alert('Duration must be > 0');
      return;
    }
  
    if (type === 'cooking') {
      if (temperature < 40 || temperature > 200) {
        alert('Temperature must be between 40 and 200');
        return;
      }
      if (speed < 1 || speed > 5) {
        alert('Speed must be between 1 and 5');
        return;
      }
    }
  
    if (type === 'instruction') {
      if (selectedIngredients.length === 0) {
        alert('Select at least 1 ingredient for instruction steps');
        return;
      }
    }
  
    const newStep: RecipeStep = {
      id: nanoid(),
      description: description.trim(),
      type,
      durationMinutes,
      ...(type === 'cooking'
        ? { cookingSettings: { temperature, speed } }
        : { ingredientIds: selectedIngredients }
      )
    };
  
    setSteps([...steps, newStep]);
  
    // Reset fields
    setDescription('');
    setDurationMinutes(1);
    setSelectedIngredients([]);
    setTemperature(40);
    setSpeed(1);
  };
  
  

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2 }}>Steps</Typography>

      <TextField
        fullWidth
        label="Step description"
        value={description}
        onChange={e => setDescription(e.target.value)}
        sx={{ mb: 2 }}
      />

      <TextField
        select
        label="Type"
        value={type}
        // onChange={e => setType(e.target.value as any)}
        onChange={(e) => setType(e.target.value as StepType)}
        sx={{ mb: 2 }}
      >
        <MenuItem value="instruction">Instruction</MenuItem>
        <MenuItem value="cooking">Cooking</MenuItem>
      </TextField>

      <TextField
  label="Duration (min)"
  type="number"
  error={durationMinutes <= 0}
  helperText={durationMinutes <= 0 ? 'Required > 0' : ''}
  value={durationMinutes}
  onChange={e => setDurationMinutes(Number(e.target.value))}
  sx={{ mb: 2, width: 150 }}
/>


      {type === 'cooking' && (
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <TextField
            label="Temp (40–200)"
            type="number"
            value={temperature}
            onChange={e => setTemperature(Number(e.target.value))}
          />
          <TextField
            label="Speed (1–5)"
            type="number"
            value={speed}
            onChange={e => setSpeed(Number(e.target.value))}
          />
        </Box>
      )}

      {type === 'instruction' && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          {ingredients.map(i => (
            <Chip
              key={i.id}
              label={i.name}
              onClick={() => {
                if (!selectedIngredients.includes(i.id)) {
                  setSelectedIngredients([...selectedIngredients, i.id]);
                }
              }}
              color={selectedIngredients.includes(i.id) ? 'primary' : 'default'}
            />
          ))}
        </Box>
      )}

      <Button variant="outlined" fullWidth onClick={addStep}>
        Add Step
      </Button>

      <Box sx={{ mt: 2 }}>
  {steps.map((s, idx) => (
    <Box
      key={s.id}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        p: 1,
        mb: 1,
        borderRadius: 1,
        bgcolor: 'grey.100'
      }}
    >
      <Box>
        <Typography variant="body1">
          {idx + 1}. {s.description}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {s.durationMinutes} min — {s.type === 'cooking' ? 'Cooking' : 'Instruction'}
        </Typography>
      </Box>

      <Box>
        {/* Move Up */}
        <IconButton
          disabled={idx === 0}
          onClick={() => {
            const updated = [...steps];
            const temp = updated[idx - 1];
            updated[idx - 1] = updated[idx];
            updated[idx] = temp;
            setSteps(updated);
          }}
        >
          <ArrowUpwardIcon fontSize="small" />
        </IconButton>

        {/* Move Down */}
        <IconButton
          disabled={idx === steps.length - 1}
          onClick={() => {
            const updated = [...steps];
            const temp = updated[idx + 1];
            updated[idx + 1] = updated[idx];
            updated[idx] = temp;
            setSteps(updated);
          }}
        >
          <ArrowDownwardIcon fontSize="small" />
        </IconButton>

        {/* Remove Step */}
        <IconButton
          onClick={() => {
            setSteps(steps.filter((_, i) => i !== idx));
          }}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  ))}
</Box>

    </Box>
  );
}

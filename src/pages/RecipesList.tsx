import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../app/store";
import { toggleFavorite } from "../features/recipes/recipesSlice";
import {
  Card,
  CardContent,
  Typography,
  IconButton,
  Chip,
  MenuItem,
  TextField,
  Box,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import { Link } from "react-router-dom";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import "../styles/RecipesList.css";

export default function RecipesList() {
  const dispatch = useDispatch();
  const recipes = useSelector((state: RootState) => state.recipes.data);

  const [filter, setFilter] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const filtered = recipes
    .filter((r) => filter.length === 0 || filter.includes(r.difficulty))
    .sort((a, b) => {
      const at = a.steps.reduce((sum, s) => sum + s.durationMinutes, 0);
      const bt = b.steps.reduce((sum, s) => sum + s.durationMinutes, 0);
      return sortOrder === "asc" ? at - bt : bt - at;
    });

  return (
    <div className="recipes-container">
      <Typography variant="h4" className="recipes-title">Recipes</Typography>

      {/* Filters */}
      <Box className="filter-section">
        <TextField
          select
          label="Filter by Difficulty"
          value=""
          className="filter-dropdown"
          onChange={(e) => {
            const value = e.target.value;
            if (!filter.includes(value)) {
              setFilter([...filter, value]);
            }
          }}
        >
          <MenuItem value="Easy">Easy</MenuItem>
          <MenuItem value="Medium">Medium</MenuItem>
          <MenuItem value="Hard">Hard</MenuItem>
        </TextField>

        {filter.map((f) => (
          <Chip
            key={f}
            label={f}
            onDelete={() => setFilter(filter.filter((x) => x !== f))}
          />
        ))}

        <ToggleButtonGroup
          value={sortOrder}
          exclusive
          onChange={(e, v) => v && setSortOrder(v)}
        >
          <ToggleButton value="asc">Time ↑</ToggleButton>
          <ToggleButton value="desc">Time ↓</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Cards */}
      <Box className="recipes-grid">
        {filtered.map((recipe) => (
          <Card className="recipe-card" key={recipe.id}>

  <CardContent
    component={Link}
    to={`/cook/${recipe.id}`}
    className="card-content"
  >
    <div className="content-wrapper">
      <Typography variant="h6" className="recipe-title">
        {recipe.title}
      </Typography>

      <Chip label={recipe.difficulty} className="recipe-chip" />

      <Typography variant="body2" className="recipe-time">
        {recipe.steps.reduce((sum, s) => sum + s.durationMinutes, 0)} mins
      </Typography>
    </div>
  </CardContent>
  <IconButton
    className="favorite-btn"
    onClick={(e) => {
      e.stopPropagation();
      dispatch(toggleFavorite(recipe.id));
    }}
  >
    {recipe.isFavorite ? (
      <StarIcon color="warning" />
    ) : (
      <StarBorderIcon />
    )}
  </IconButton>
</Card>

        ))}
      </Box>

      {filtered.length === 0 && (
        <Typography className="no-result-msg">No matching recipes found</Typography>
      )}
    </div>
  );
}

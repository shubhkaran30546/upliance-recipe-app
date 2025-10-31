import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import RecipesList from './pages/RecipesList';
import CreateRecipe from './pages/CreateRecipe';
import CookPage from './pages/CookPage';
import { Container, AppBar, Toolbar, Typography, Button, Drawer } from '@mui/material';
import MiniPlayer from './components/MiniPlayer';
import AppSnackbar from './components/AppSnackbar';
import './styles/responsive.css';

function App() {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <AppBar position="static">
  <Toolbar>

    {/* Mobile Menu Button */}
    <Button
      color="inherit"
      className="menu-btn"
      onClick={() => setOpen(true)}
      sx={{ display: { sm: 'none' } }}
    >
      ☰
    </Button>

    <Typography
      variant="h6"
      sx={{ flexGrow: 1 }}
      className="navbar-title"
    >
      Upliance - Recipes
    </Typography>

    {/* Desktop Menu */}
    <div className="desktop-nav">
      <Button color="inherit" component={Link} to="/recipes">
        Recipes
      </Button>
      <Button color="inherit" component={Link} to="/create">
        Create Recipe
      </Button>
    </div>

  </Toolbar>
</AppBar>

{/* Mobile Drawer */}
<Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
  <div className="mobile-menu">
    <Button component={Link} to="/recipes" onClick={() => setOpen(false)}>
      Recipes
    </Button>
    <Button component={Link} to="/create" onClick={() => setOpen(false)}>
      Create Recipe
    </Button>
  </div>
</Drawer>



      <Container sx={{ mt: 3 }}>
        <Routes>
          <Route path="/" element={<RecipesList />} />
          <Route path="/recipes" element={<RecipesList />} />
          <Route path="/create" element={<CreateRecipe />} />
          <Route path="/cook/:id" element={<CookPage />} />
        </Routes>
      </Container>
      <AppSnackbar />
      <MiniPlayer />
    </div>
  );
}

export default App;

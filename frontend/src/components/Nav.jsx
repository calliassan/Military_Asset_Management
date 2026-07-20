import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";

import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  const logout = () => {
    localStorage.clear();

    navigate("/login");
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: 1201,
      }}
    >
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Military Asset Management
        </Typography>

        <Box textAlign="right" mr={2}>
          <Typography variant="body2">{user?.name}</Typography>

          <Typography variant="caption">{user?.role}</Typography>
        </Box>

        <Button color="inherit" onClick={logout}>
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;

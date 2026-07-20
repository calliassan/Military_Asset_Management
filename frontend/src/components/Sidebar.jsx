import {
  Dashboard,
  Warehouse,
  Inventory,
  ShoppingCart,
  SwapHoriz,
  Assignment,
  History,
  MilitaryTech,
} from "@mui/icons-material";

import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
} from "@mui/material";

import { NavLink } from "react-router-dom";

const drawerWidth = 240;

const menuItems = [
  {
    text: "Dashboard",
    path: "/",
    icon: <Dashboard />,
  },
  {
    text: "Bases",
    path: "/bases",
    icon: <MilitaryTech />,
  },
  {
    text: "Equipment",
    path: "/equipment",
    icon: <Warehouse />,
  },
  {
    text: "Inventory",
    path: "/inventory",
    icon: <Inventory />,
  },
  {
    text: "Purchases",
    path: "/purchases",
    icon: <ShoppingCart />,
  },
  {
    text: "Transfers",
    path: "/transfers",
    icon: <SwapHoriz />,
  },
  {
    text: "Assignments",
    path: "/assignments",
    icon: <Assignment />,
  },
  {
    text: "Audit Logs",
    path: "/audit-logs",
    icon: <History />,
  },
];

const Sidebar = () => {
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,

        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
        },
      }}
    >
      <Toolbar />

      <List>
        {menuItems.map((item) => (
          <NavLink
            key={item.text}
            to={item.path}
            style={{
              textDecoration: "none",
              color: "inherit",
            }}
          >
            {({ isActive }) => (
              <ListItemButton selected={isActive}>
                <ListItemIcon>{item.icon}</ListItemIcon>

                <ListItemText primary={item.text} />
              </ListItemButton>
            )}
          </NavLink>
        ))}
      </List>
    </Drawer>
  );
};

export default Sidebar;

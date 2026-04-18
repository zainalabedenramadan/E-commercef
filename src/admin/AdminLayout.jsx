import React, { useState, useEffect } from "react";
import {
  Link,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  CssBaseline,
  Box,
  IconButton,
  Tooltip,
} from "@mui/material";

import HomeIcon from "@mui/icons-material/Home";

const drawerWidthExpanded = 260;
const drawerWidthCollapsed = 70;

const menuItems = [
  { to: "/admin/users", label: "المستخدمين" },
  { to: "/admin/companies", label: "الشركات" },
  { to: "/admin/categories", label: "التصنيفات" },
  { to: "/admin/products", label: "المنتجات" },
  { to: "/admin/orders", label: "الطلبات" },
  { to: "/admin/carts", label: "السلال" },
];

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarExpanded, setSidebarExpanded] =
    useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const handleGoToCompanies = () => {
    navigate("/company");
  };

  return (
    <Box
      sx={{
        display: "flex",
        direction: "rtl",
        backgroundColor: "#EAEDED",
        minHeight: "100vh",
      }}
    >
      <CssBaseline />

      {/* Header */}
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) =>
            theme.zIndex.drawer + 1,
          backgroundColor: "#131921",
          borderBottom:
            "3px solid #FFD814",
          boxShadow: 3,
        }}
      >
        <Toolbar>
          <Typography
            variant="h6"
            sx={{
              flexGrow: 1,
              fontWeight: "bold",
              fontSize: "24px",
              color: "#fff",
            }}
          >
            لوحة التحكم
          </Typography>

          <Tooltip title="الرجوع للرئيسية">
            <IconButton
              onClick={
                handleGoToCompanies
              }
              sx={{
                color: "#FFD814",
                "&:hover": {
                  backgroundColor:
                    "#232F3E",
                },
              }}
            >
              <HomeIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Drawer
        variant="permanent"
        onMouseEnter={() =>
          setSidebarExpanded(true)
        }
        onMouseLeave={() =>
          setSidebarExpanded(false)
        }
        sx={{
          width: sidebarExpanded
            ? drawerWidthExpanded
            : drawerWidthCollapsed,
          flexShrink: 0,
          whiteSpace: "nowrap",

          "& .MuiDrawer-paper": {
            width: sidebarExpanded
              ? drawerWidthExpanded
              : drawerWidthCollapsed,
            transition:
              "width 0.3s ease",
            overflowX: "hidden",
            top: "64px",
            height:
              "calc(100vh - 64px)",
            boxSizing:
              "border-box",
            backgroundColor:
              "#232F3E",
            color: "#fff",
            borderLeft:
              "3px solid #FFD814",
          },
        }}
      >
        <List>
          <ListItem>
            <ListItemText
              primary="لوحة التحكم"
              sx={{
                textAlign: "center",
                opacity:
                  sidebarExpanded
                    ? 1
                    : 0,
                transition:
                  "opacity 0.3s ease",
                fontWeight:
                  "bold",
                color:
                  "#FFD814",
              }}
            />
          </ListItem>

          {menuItems.map(
            ({ to, label }) => (
              <ListItem
                key={to}
                disablePadding
              >
                <ListItemButton
                  component={Link}
                  to={to}
                  sx={{
                    justifyContent:
                      sidebarExpanded
                        ? "initial"
                        : "center",
                    px: 2.5,
                    py: 1.5,
                    "&:hover": {
                      backgroundColor:
                        "#37475A",
                      borderRight:
                        "4px solid #FFD814",
                    },
                  }}
                >
                  <ListItemText
                    primary={label}
                    sx={{
                      opacity:
                        sidebarExpanded
                          ? 1
                          : 0,
                      transition:
                        "opacity 0.3s ease",
                    }}
                  />
                </ListItemButton>
              </ListItem>
            )
          )}
        </List>
      </Drawer>

      {/* Main */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 4,
          mt: "64px",
          ml: sidebarExpanded
            ? `${drawerWidthExpanded}px`
            : `${drawerWidthCollapsed}px`,
          transition:
            "margin-left 0.3s ease",
          backgroundColor:
            "#fff",
          borderRadius: "16px",
          m: 3,
          boxShadow: 2,
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default AdminLayout;
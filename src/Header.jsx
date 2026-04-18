import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCookies } from "react-cookie";
import axios from "axios";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";

import HomeIcon from "@mui/icons-material/Home";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import ChatIcon from "@mui/icons-material/Chat";
import LogoutIcon from "@mui/icons-material/Logout";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import ListAltIcon from "@mui/icons-material/ListAlt";

import {
  createTheme,
  ThemeProvider,
} from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

/* Amazon Theme */
const theme = createTheme({
  direction: "rtl",
  palette: {
    primary: {
      main: "#131921",
    },
    secondary: {
      main: "#FFD814",
    },
    background: {
      default: "#EAEDED",
    },
  },
  typography: {
    fontFamily: "Arial, sans-serif",
  },
});

function Header() {
  const navigate = useNavigate();

  const [cookies, setCookie, removeCookie] =
    useCookies([
      "access_token",
      "refresh_token",
      "role",
    ]);

  const [isAdmin, setIsAdmin] =
    useState(false);
  const [avatarUrl, setAvatarUrl] =
    useState(null);
  const [cartCode, setCartCode] =
    useState(null);

  const isLoggedIn = Boolean(
    cookies.access_token
  );
  const token = cookies.access_token;

  useEffect(() => {
    if (isLoggedIn) {
      const fetchUserAndCart =
        async () => {
          try {
            const userResponse =
              await axios.get(
                "http://127.0.0.1:8000/mee/",
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

            const userData =
              userResponse.data;

            const adminStatus =
              userData.user_type ===
              "admin";

            setIsAdmin(adminStatus);

            setCookie(
              "role",
              userData.user_type,
              {
                path: "/",
              }
            );

            const cartResponse =
              await axios.get(
                "http://127.0.0.1:8000/api/cart/",
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

            const userCarts =
              cartResponse.data.results.filter(
                (cart) =>
                  cart.user ===
                  userData.email
              );

            if (
              userCarts.length > 0
            ) {
              setCartCode(
                userCarts[0].cartcode
              );
            } else {
              setCartCode(null);
            }
          } catch (error) {
            console.error(error);
            setCartCode(null);
            setIsAdmin(false);
            removeCookie("role", {
              path: "/",
            });
          }
        };

      fetchUserAndCart();
    }
  }, [
    isLoggedIn,
    token,
    setCookie,
    removeCookie,
  ]);

  useEffect(() => {
    if (isLoggedIn) {
      const fetchProfile =
        async () => {
          try {
            const profileRes =
              await axios.get(
                "http://127.0.0.1:8000/api/profiles/",
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

            const userRes =
              await axios.get(
                "http://127.0.0.1:8000/mee/",
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

            const profiles =
              profileRes.data.results;

            const userEmail =
              userRes.data.email;

            const matchingProfile =
              profiles.find(
                (profile) =>
                  profile.user_email ===
                  userEmail
              );

            setAvatarUrl(
              matchingProfile?.avatar ||
                null
            );
          } catch (err) {
            console.error(err);
            setAvatarUrl(null);
          }
        };

      fetchProfile();
    }
  }, [isLoggedIn, token]);

  const handleLogout =
    async () => {
      try {
        await axios.post(
          "http://127.0.0.1:8000/logout/",
          {
            refresh:
              cookies.refresh_token,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        removeCookie(
          "access_token",
          {
            path: "/",
          }
        );
        removeCookie(
          "refresh_token",
          {
            path: "/",
          }
        );
        removeCookie("role", {
          path: "/",
        });

        navigate("/login");
      } catch (err) {
        console.error(err);
      }
    };

  const handleNavigate = (
    path
  ) => {
    navigate(path);
  };

  const goToCart = () => {
    if (cartCode) {
      navigate(
        `/cart/${cartCode}`
      );
    } else {
      navigate("/cart");
    }
  };

const navButtonStyle = {
  color: "#fff",
  borderRadius: "8px",
  px: 2,
  transition:
    "background-color 0.3s ease, color 0.3s ease",
  "&:hover": {
    backgroundColor: "#FFD814",
    color: "#111",
  },
};

  return (
    <ThemeProvider
      theme={theme}
    >
      <CssBaseline />

      <AppBar
  position="fixed"
  elevation={4}
  sx={{
    zIndex: 1300,
    backgroundColor: "#131921",
    borderBottom: "3px solid #FFD814",
    marginBottom: 0,   // 👈 مهم
  }}
>
        <Toolbar
          sx={{
            display: "flex",
            justifyContent:
              "space-between",
            minHeight: "70px",
          }}
        >
          <Typography
            variant="h6"
            sx={{
              flexGrow: 1,
              fontWeight: "bold",
              color: "#fff",
              fontSize: "24px",
            }}
          >
            منصة التجارة
            الإلكترونية
          </Typography>

          <Box
            sx={{
              display: "flex",
              gap: 1,
              alignItems:
                "center",
            }}
          >
            {isLoggedIn ? (
              <>
                <Button
                  startIcon={
                    <HomeIcon />
                  }
                  onClick={() =>
                    handleNavigate(
                      "/company"
                    )
                  }
                  sx={
                    navButtonStyle
                  }
                >
                  الرئيسية
                </Button>

                <Button
                  startIcon={
                    <ChatIcon />
                  }
                  onClick={() =>
                    handleNavigate(
                      "/room"
                    )
                  }
                  sx={
                    navButtonStyle
                  }
                >
                  الدردشة
                </Button>

                <Button
                  onClick={
                    goToCart
                  }
                  startIcon={
                    <Badge
                      badgeContent={
                        cartCode
                          ? 1
                          : 0
                      }
                      color="error"
                    >
                      <ShoppingCartIcon />
                    </Badge>
                  }
                  sx={{
                    color: "#fff",
                    borderRadius:
                      "8px",
                    px: 2,
                    transition:
                      "background-color 0.3s ease, color 0.3s ease",
                    "&:hover": {
                      backgroundColor:
                        "#FFD814",
                      color: "#111",
                    },
                  }}
                >
                  السلة
                </Button>

                <Button
                  startIcon={
                    <ListAltIcon />
                  }
                  onClick={() =>
                    handleNavigate(
                      "/orders"
                    )
                  }
                  sx={
                    navButtonStyle
                  }
                >
                  الطلبات
                </Button>

                {isAdmin && (
                  <Button
                    startIcon={
                      <AdminPanelSettingsIcon />
                    }
                    onClick={() =>
                      handleNavigate(
                        "/admin/users"
                      )
                    }
                    sx={
                      navButtonStyle
                    }
                  >
                    لوحة التحكم
                  </Button>
                )}

                <Button
                  startIcon={
                    <LogoutIcon />
                  }
                  onClick={
                    handleLogout
                  }
                  sx={
                    navButtonStyle
                  }
                >
                  خروج
                </Button>

                <Button
                  onClick={() =>
                    handleNavigate(
                      "/profile"
                    )
                  }
                  sx={{
                    color:
                      "#fff",
                    borderRadius:
                      "8px",
                    "&:hover":
                      {
                        backgroundColor:
                          "#232F3E",
                      },
                  }}
                >
                  <Avatar
                    src={
                      avatarUrl
                    }
                    alt="الصورة"
                    sx={{
                      width: 36,
                      height: 36,
                      ml: 1,
                      border:
                        "2px solid #FFD814",
                    }}
                  />
                  الملف الشخصي
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={() =>
                    navigate(
                      "/login"
                    )
                  }
                  sx={
                    navButtonStyle
                  }
                >
                  تسجيل الدخول
                </Button>

                <Button
                  onClick={() =>
                    navigate(
                      "/register"
                    )
                  }
                  sx={{
                    backgroundColor:
                      "#FFD814",
                    color: "#111",
                    fontWeight:
                      "bold",
                    borderRadius:
                      "8px",
                    "&:hover":
                      {
                        backgroundColor:
                          "#F7CA00",
                      },
                  }}
                >
                  مستخدم جديد
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>
    </ThemeProvider>
  );
}

export default Header;
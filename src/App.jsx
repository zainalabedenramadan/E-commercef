import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { CookiesProvider, useCookies } from "react-cookie";

import LoginForm from "./loginform";
import OTPForm from "./OTPForm";
import Logout from "./logout";
import RegisterForm from "./RegisterForm";
import CompanyForm from "./comp";
import ProductDetails from "./ProductDetails";
import CartButton from "./cart";
import CartDetails from "./add";
import OrderList from "./order";
import Profile from "./Profile";
import ChatApp from "./pagemessage";
import RoomsPage from "./RoomsPage";
import ProtectedRoute from "./ProtectedRoute";
import AdminLayout from "./admin/AdminLayout";
import UserDashboard from "./admin/admin";
import CompanyDashboard from "./admin/CompanyDashboard";
import ProductTypeDashboard from "./admin/ProductTypeDashboard";
import ProductDashboard from "./admin/ProductDashboard";
import AdminOrders from "./admin/AdminOrders";
import AdminCarts from "./admin/AdminCarts";
import "../src/Css/logout.css";

function AppRoutes() {
  const [cookies] = useCookies(["role"]);
  const isAdmin = cookies.role === "admin";

  return (
    <Router>
      <Routes>
        <Route path="/" element={<CompanyForm />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/otp" element={<OTPForm />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="/register" element={<RegisterForm />} />
        <Route path="/company" element={<CompanyForm />} />

        <Route path="/product/:id" element={<ProductDetails />} />

        <Route path="/cart" element={<CartButton />} />
        <Route path="/cart/:cartcode" element={<CartDetails />} />

        <Route path="/orders" element={<OrderList />} />
        <Route path="/profile" element={<Profile />} />

        <Route path="/msg/:roomName" element={<ChatApp />} />
        <Route path="/room" element={<RoomsPage />} />

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute isAllowed={isAdmin} redirectPath="/login">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="users" element={<UserDashboard />} />
          <Route path="companies" element={<CompanyDashboard />} />
          <Route path="categories" element={<ProductTypeDashboard />} />
          <Route path="products" element={<ProductDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="carts" element={<AdminCarts />} />
        </Route>
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <CookiesProvider>
      <AppRoutes />
    </CookiesProvider>
  );
}

export default App;
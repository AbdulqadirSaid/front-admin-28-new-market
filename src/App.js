// src/App.js
import React, { useEffect } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AuthProvider } from "./Authentication/AuthContext";
import ProtectedRoute from "./Authentication/ProtectedRoute";

import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import ForgotPasswordForm from "./ForgotPasswordForm";
import "./../node_modules/bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

// ADMIN COMPONENTS
import AdminDash from "./admin/AdminDashboard";
import ManageMarkets from "./admin/ManageMarkets";
import ManageCustomers from "./admin/ManageCustomers";
import ManageMarketOwners from "./admin/ManageMarketOwners";
import AddCustomer from "./admin/AddCustomer";
import EditCustomer from "./admin/EditCustomer";
import ViewCustomer from "./admin/ViewCustomer";
import EditMarketOwner from "./admin/EditMarketOwner";
import ViewMarketOwner from "./admin/ViewMarketOwner";
import AddMarket from "./admin/AddMarket";
import ViewMarket from "./admin/ViewMarket";
import EditMarket from "./admin/EditMarket";
import RegisterMarketOwner from "./admin/RegisterMarketOwner";

// OWNER COMPONENTS
import OwnerDashboard from "./owner/OwnerDashboard"; 
import ManageMarketInfo from "./owner/ManageMarketInfo";
import ManageBookings from "./owner/ManageBookings";
import ManageReports from "./owner/ManageReports";
import ManagePaymentInfo from "./owner/ManagePaymentInfo";
import SettingAccount from "./owner/SettingAccount";

// CUSTOMER COMPONENTS
import CustomerDash from "./customer/CustomerDashboard";
import BrowseMarket from "./customer/BrowseMarket";
import ManagePayment from "./customer/ManagePayment";
import PayWithControlNumber from "./customer/PayWithControlNumber";
import SystemSetting from "./customer/SystemSetting";
import FloorsInfo from "./customer/FloorsInfo";
import MarketSpacesInfo from "./customer/MarketSpacesInfo";
import BookingInfo from "./customer/BookingInfo";
import Notifications from "./customer/Notifications";

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  // ================= GLOBAL BACK-BUTTON HANDLER =================
  useEffect(() => {
    window.history.pushState(null, "", window.location.href);

    const handlePopState = () => {
      const user = JSON.parse(localStorage.getItem("user"));

      if (!user) {
        // Logged out → force login page
        navigate("/", { replace: true });
      } else {
        // Logged in → prevent going back to login page
        if (location.pathname === "/") {
          switch (user.role) {
            case "ADMIN":
              navigate("/admin-dash", { replace: true });
              break;
            case "MARKET_OWNER":
              navigate("/owner-dash", { replace: true });
              break;
            case "CUSTOMER":
              navigate("/dashboard", { replace: true });
              break;
            default:
              navigate("/", { replace: true });
          }
        }
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [location, navigate]);

  return (
    <AuthProvider>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LoginForm />} />
        <Route path="/forgot-password" element={<ForgotPasswordForm />} />
        <Route path="/register-form" element={<RegisterForm />} />

        {/* ================= ADMIN ROUTES ================= */}
        <Route path="/admin-dash" element={<ProtectedRoute allowedRoles={["ADMIN"]}><AdminDash /></ProtectedRoute>} />
        <Route path="/manage-markets" element={<ProtectedRoute allowedRoles={["ADMIN"]}><ManageMarkets /></ProtectedRoute>} />
        <Route path="/manage-customers" element={<ProtectedRoute allowedRoles={["ADMIN"]}><ManageCustomers /></ProtectedRoute>} />
        <Route path="/market-owners" element={<ProtectedRoute allowedRoles={["ADMIN"]}><ManageMarketOwners /></ProtectedRoute>} />
        <Route path="/add-customer" element={<ProtectedRoute allowedRoles={["ADMIN"]}><AddCustomer /></ProtectedRoute>} />
        <Route path="/edit-customer/:id" element={<ProtectedRoute allowedRoles={["ADMIN"]}><EditCustomer /></ProtectedRoute>} />
        <Route path="/view-customer/:id" element={<ProtectedRoute allowedRoles={["ADMIN"]}><ViewCustomer /></ProtectedRoute>} />
        <Route path="/market-owners/:id" element={<ProtectedRoute allowedRoles={["ADMIN"]}><ViewMarketOwner /></ProtectedRoute>} />
        <Route path="/edit-market-owner/:id" element={<ProtectedRoute allowedRoles={["ADMIN"]}><EditMarketOwner /></ProtectedRoute>} />
        <Route path="/add-market" element={<ProtectedRoute allowedRoles={["ADMIN"]}><AddMarket /></ProtectedRoute>} />
        <Route path="/view-market/:id" element={<ProtectedRoute allowedRoles={["ADMIN"]}><ViewMarket /></ProtectedRoute>} />
        <Route path="/edit-market/:id" element={<ProtectedRoute allowedRoles={["ADMIN"]}><EditMarket /></ProtectedRoute>} />
        <Route path="/register_market_owner" element={<ProtectedRoute allowedRoles={["ADMIN"]}><RegisterMarketOwner /></ProtectedRoute>} />

        {/* ================= OWNER ROUTES ================= */}
        <Route path="/owner-dash" element={<ProtectedRoute allowedRoles={["MARKET_OWNER"]}><OwnerDashboard /></ProtectedRoute>} />
        <Route path="/market-info" element={<ProtectedRoute allowedRoles={["MARKET_OWNER"]}><ManageMarketInfo /></ProtectedRoute>} />
        <Route path="/manage-bookings" element={<ProtectedRoute allowedRoles={["MARKET_OWNER"]}><ManageBookings /></ProtectedRoute>} />
        <Route path="/manage-reports" element={<ProtectedRoute allowedRoles={["MARKET_OWNER"]}><ManageReports /></ProtectedRoute>} />
        <Route path="/payment-info" element={<ProtectedRoute allowedRoles={["MARKET_OWNER"]}><ManagePaymentInfo /></ProtectedRoute>} />
        <Route path="/setting-accounts" element={<ProtectedRoute allowedRoles={["MARKET_OWNER"]}><SettingAccount /></ProtectedRoute>} />

        {/* ================= CUSTOMER ROUTES ================= */}
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><CustomerDash /></ProtectedRoute>} />
        <Route path="/browse-market" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><BrowseMarket /></ProtectedRoute>} />
        <Route path="/booking-info" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><BookingInfo /></ProtectedRoute>} />
        <Route path="/manage-payments" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><ManagePayment /></ProtectedRoute>} />
        <Route path="/pay" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><PayWithControlNumber /></ProtectedRoute>} />
        <Route path="/system-setting" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><SystemSetting /></ProtectedRoute>} />
        <Route path="/select-floors" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><FloorsInfo /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><Notifications /></ProtectedRoute>} />
        <Route path="/market-spaces" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><MarketSpacesInfo /></ProtectedRoute>} />
      </Routes>
    </AuthProvider>
  );
}

export default App;

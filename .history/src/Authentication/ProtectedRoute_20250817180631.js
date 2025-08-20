// src/components/ProtectedRoute.js
import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useContext(AuthContext);

  if (!user) return <Navigate to="/" />; // kama hana login, redirect kwenye login

  if (!allowedRoles.includes(user.role)) return <Navigate to="/" />; // role si sahihi, redirect login

  return children; // user ana ruhusa, mpe component
};

export default ProtectedRoute;

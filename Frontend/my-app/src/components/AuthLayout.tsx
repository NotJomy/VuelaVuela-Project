"use client";

import React from "react";
import GradientBackground from "./GradientBackground";
import FloatingElements from "./FloatingElements";
import AuthHeader from "./AuthHeader";
import GlobalStyles from "./GlobalStyles";

interface AuthLayoutProps {
  children: React.ReactNode;
  currentPage: "login" | "signup" | "admin-signup" | "admin-delete" | "forgot-password";
}

export default function AuthLayout({ children, currentPage }: AuthLayoutProps) {
  return (
    <GradientBackground>
      <FloatingElements currentPage={currentPage} />
      <AuthHeader currentPage={currentPage} />
      {children}
      <GlobalStyles />
    </GradientBackground>
  );
}
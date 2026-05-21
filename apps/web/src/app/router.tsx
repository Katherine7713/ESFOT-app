import { lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

const ConfirmEmailPage = lazy(() => 
    import("@/pages/confirm-email/ui/ConfirmEmailPage").then((module) => ({
    default: module.ConfirmEmailPage}))
);

const ResetPasswordPage = lazy(() => 
    import("@/pages/reset-password/ui/ResetPasswordPage").then((module) => ({
    default: module.ResetPasswordPage}))
);

export const AppRouter = () => (
    <BrowserRouter>
        <Routes>
        <Route path="/confirm-email"  element={<ConfirmEmailPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        {/* Ruta por defecto: redirige al confirm-email */}
        <Route path="*" element={<Navigate to="/confirm-email" replace />} />
        </Routes>
    </BrowserRouter>
);

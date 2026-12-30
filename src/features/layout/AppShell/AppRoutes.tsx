import { Navigate, Route, Routes, useLocation } from "react-router";
import { allRoutes } from "../../../routes";
import NotAvailable from "../NotAvailable/NotAvailable";
import ManualPage from "../../manual/ManualPage";

export default function AppRoutes({ canManage }: { canManage: boolean }) {
  const { search, hash } = useLocation();
  return (
    <Routes>
      <Route path="/manual" element={<ManualPage />} />
      <Route
        path="/mytasks"
        element={
          <Navigate to={{ pathname: "/mis-tareas", search, hash }} replace />
        }
      />
      {allRoutes.map((route) => (
        <Route
          key={route.path}
          path={route.path}
          element={
            route.requiresAdmin && !canManage ? (
              <NotAvailable />
            ) : (
              <route.Component canManage={canManage} />
            )
          }
        />
      ))}
      <Route path="*" element={<NotAvailable />} />
    </Routes>
  );
}

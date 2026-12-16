import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout, ProtectedRoute } from '@/components/layout';
import {
  AuthPage,
  BrowsePage,
  DashboardPage,
  HomePage,
  ItemDetailPage,
  NotFoundPage,
  ReportItemPage,
} from '@/pages';

export function AppRouter() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="browse" element={<BrowsePage />} />
          <Route path="report" element={<ReportItemPage />} />
          <Route path="items/:id" element={<ItemDetailPage />} />
          <Route path="auth" element={<AuthPage />} />
          <Route
            path="dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

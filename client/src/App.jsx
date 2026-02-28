import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/layout/ProtectedRoute.jsx';
import { Layout } from './components/layout/Layout.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { DeckDetailPage } from './pages/DeckDetailPage.jsx';
import { StudyPage } from './pages/StudyPage.jsx';
import { ProgressPage } from './pages/ProgressPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';
import { AccountPage } from './pages/AccountPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public — login only */}
        <Route path="/login" element={<LoginPage />} />

        {/* Authenticated */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/decks/:deckId" element={<DeckDetailPage />} />
            <Route path="/decks/:deckId/study" element={<StudyPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/account" element={<AccountPage />} />
          </Route>
        </Route>

        {/* Admin only */}
        <Route element={<ProtectedRoute requiredRole="admin" />}>
          <Route element={<Layout />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

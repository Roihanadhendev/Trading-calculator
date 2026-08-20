import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AppShell from './components/layout/AppShell';
import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';
import DashboardPage from './features/dashboard/DashboardPage';
import JournalPage from './features/journal/JournalPage';
import SetupPage from './features/setups/SetupPage';
import RiskCalculatorPage from './features/risk/RiskCalculatorPage';
import MetodePage from './features/metode/MetodePage';
import MonteCarloPage from './features/montecarlo/MonteCarloPage';
import SettingsPage from './features/settings/SettingsPage';
import CompoundingPage from './features/tools/CompoundingPage';
import SequencePage from './features/tools/SequencePage';
import DrawdownPage from './features/tools/DrawdownPage';
import AveragingPage from './features/tools/AveragingPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/setups" element={<SetupPage />} />
          <Route path="/risk" element={<RiskCalculatorPage />} />
          <Route path="/metode" element={<MetodePage />} />
          <Route path="/montecarlo" element={<MonteCarloPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/tools/compounding" element={<CompoundingPage />} />
          <Route path="/tools/sequence" element={<SequencePage />} />
          <Route path="/tools/drawdown" element={<DrawdownPage />} />
          <Route path="/tools/averaging" element={<AveragingPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
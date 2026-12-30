import { Navigate, Route, Routes } from 'react-router-dom';
import { StudioShell } from './layouts/StudioShell';
import {
  ForgotPasswordPage,
  LoginPage,
  ResetPasswordPage,
  SignupPage,
  WelcomePage,
} from './features/auth/AuthPages';
import { OnboardingPage } from './features/onboarding/OnboardingPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { CreatorToolkitPage } from './features/toolkit/CreatorToolkitPage';
import { StoryBuilderPage } from './features/story/StoryBuilderPage';
import { CharactersPage } from './features/characters/CharactersPage';
import { StylesPage } from './features/styles/StylesPage';
import { StudioPage } from './features/studio/StudioPage';
import { EditorPage } from './features/editor/EditorPage';
import { LibraryPage } from './features/library/LibraryPage';
import { HistoryPage } from './features/history/HistoryPage';
import { SettingsPage } from './features/settings/SettingsPage';

export function App() {
  return (
    <Routes>
      {/* Public Auth & Onboarding Routes */}
      <Route path="/welcome" element={<WelcomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/onboarding" element={<OnboardingPage />} />

      {/* Authenticated Studio Shell Routes */}
      <Route element={<StudioShell />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/toolkit" element={<CreatorToolkitPage />} />
        <Route path="/studio" element={<StudioPage />} />
        <Route path="/story" element={<StoryBuilderPage />} />
        <Route path="/characters" element={<CharactersPage />} />
        <Route path="/styles" element={<StylesPage />} />
        <Route path="/editor" element={<EditorPage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

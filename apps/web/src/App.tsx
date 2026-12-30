import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from '@/components/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { StoryBuilderPage } from '@/pages/StoryBuilderPage';
import { CharactersPage } from '@/pages/CharactersPage';
import { StudioPage } from '@/pages/StudioPage';
import { StylesPage } from '@/pages/StylesPage';
import { EditorPage } from '@/pages/EditorPage';
import { LibraryPage } from '@/pages/LibraryPage';
import { HistoryPage } from '@/pages/HistoryPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { LoginPage } from '@/pages/LoginPage';

const queryClient = new QueryClient();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/*"
            element={
              <AppShell>
                <Routes>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/story" element={<StoryBuilderPage />} />
                  <Route path="/characters" element={<CharactersPage />} />
                  <Route path="/studio" element={<StudioPage />} />
                  <Route path="/styles" element={<StylesPage />} />
                  <Route path="/editor" element={<EditorPage />} />
                  <Route path="/library" element={<LibraryPage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AppShell>
            }
          />
        </Routes>
      </HashRouter>
    </QueryClientProvider>
  );
}

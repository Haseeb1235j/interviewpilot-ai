import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Layout
import Layout from './components/layout/Layout.jsx';

// Pages
import Dashboard from './pages/Dashboard.jsx';
import InterviewRoom from './pages/InterviewRoom.jsx';
import VoiceInterview from './pages/VoiceInterview.jsx';
import AvatarStudio from './pages/AvatarStudio.jsx';
import ResumeMemory from './pages/ResumeMemory.jsx';
import SkillGrip from './pages/SkillGrip.jsx';
import ProjectDive from './pages/ProjectDive.jsx';
import Reports from './pages/Reports.jsx';
import StudyPlan from './pages/StudyPlan.jsx';
import Settings from './pages/Settings.jsx';
import Ethics from './pages/Ethics.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false
    }
  }
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Main layout wrapper */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="resume" element={<ResumeMemory />} />
            <Route path="interview" element={<InterviewRoom />} />
            <Route path="voice-interview" element={<VoiceInterview />} />
            <Route path="avatar-studio" element={<AvatarStudio />} />
            <Route path="skill-coach" element={<SkillGrip />} />
            <Route path="project-dive" element={<ProjectDive />} />
            <Route path="reports" element={<Reports />} />
            <Route path="study-plan" element={<StudyPlan />} />
            <Route path="settings" element={<Settings />} />
            <Route path="ethics" element={<Ethics />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

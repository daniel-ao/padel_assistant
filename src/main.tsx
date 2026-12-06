import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './styles/tokens.css'
import './styles/base.css'
import { Landing } from './landing/Landing'
import { AppShell } from './app/AppShell'
import { HomeScreen } from './app/Home'
import { ConfirmScreen } from './app/Confirm'
import { DoneScreen, DrillsScreen, MessageScreen, PlanScreen, ProfileScreen, TraineesScreen } from './app/Trainee'

// Hash routes work the same on GitHub Pages and Vercel, with no server rewrites.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<AppShell />}>
          <Route index element={<HomeScreen />} />
          <Route path="confirm" element={<ConfirmScreen />} />
          <Route path="done" element={<DoneScreen />} />
          <Route path="plan" element={<PlanScreen key="next" />} />
          <Route path="trainees" element={<TraineesScreen />} />
          <Route path="drills" element={<DrillsScreen />} />
          <Route path="t/:id" element={<ProfileScreen />} />
          <Route path="t/:id/plan" element={<PlanScreen />} />
          <Route path="t/:id/message" element={<MessageScreen />} />
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>,
)

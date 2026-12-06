import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './styles/tokens.css'
import './styles/base.css'
import { Landing } from './landing/Landing'
import { AppShell } from './app/AppShell'
import { DebriefScreen } from './app/Debrief'
import { ConfirmScreen } from './app/Confirm'
import { DoneScreen, GroupForm, GroupScreen, PeopleScreen, ProfileScreen, TraineeForm } from './app/People'
import { MessageScreen, PlanScreen } from './app/PlanMessage'
import { DrillForm, DrillsScreen } from './app/Drills'
import { SettingsScreen } from './app/Settings'

// Hash routes work the same on GitHub Pages and Vercel, with no server rewrites.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<AppShell />}>
          <Route index element={<DebriefScreen />} />
          <Route path="confirm" element={<ConfirmScreen />} />
          <Route path="done" element={<DoneScreen />} />
          <Route path="people" element={<PeopleScreen />} />
          <Route path="t/new" element={<TraineeForm key="new" />} />
          <Route path="t/:id" element={<ProfileScreen />} />
          <Route path="t/:id/edit" element={<TraineeForm />} />
          <Route path="t/:id/plan" element={<PlanScreen />} />
          <Route path="t/:id/message" element={<MessageScreen />} />
          <Route path="g/new" element={<GroupForm key="new" />} />
          <Route path="g/:id" element={<GroupScreen />} />
          <Route path="g/:id/edit" element={<GroupForm />} />
          <Route path="g/:id/plan" element={<PlanScreen />} />
          <Route path="g/:id/message" element={<MessageScreen />} />
          <Route path="drills" element={<DrillsScreen />} />
          <Route path="drills/new" element={<DrillForm key="new" />} />
          <Route path="drills/:id" element={<DrillForm />} />
          <Route path="settings" element={<SettingsScreen />} />
          <Route path="*" element={<DebriefScreen />} />
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>,
)

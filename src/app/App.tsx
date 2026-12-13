import type { AppServices } from '@application'
import { LibraryPage } from '@ui/pages/LibraryPage'
import { ReferenceTrackPage } from '@ui/pages/ReferenceTrackPage'
import { SongWorkspaceLayout } from '@ui/pages/SongWorkspaceLayout'
import { SongPage } from '@ui/pages/SongPage'
import { ServicesProvider } from '@ui/providers/ServicesProvider'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'

export default function App({ services }: { services: AppServices }) {
  return (
    <ServicesProvider services={services}>
      <HashRouter>
        <Routes>
          <Route path="/" element={<LibraryPage />} />
          <Route path="/songs/:songId" element={<SongWorkspaceLayout />}>
            <Route index element={<SongPage />} />
            <Route path="reference" element={<ReferenceTrackPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </ServicesProvider>
  )
}

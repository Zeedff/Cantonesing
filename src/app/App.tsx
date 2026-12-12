import type { AppServices } from '@application'
import { FullRecordingPage } from '@ui/pages/FullRecordingPage'
import { LibraryPage } from '@ui/pages/LibraryPage'
import { ReferenceTrackPage } from '@ui/pages/ReferenceTrackPage'
import { SongPage } from '@ui/pages/SongPage'
import { ServicesProvider } from '@ui/providers/ServicesProvider'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'

export default function App({ services }: { services: AppServices }) {
  return (
    <ServicesProvider services={services}>
      <HashRouter>
        <Routes>
          <Route path="/" element={<LibraryPage />} />
          <Route path="/songs/:songId" element={<SongPage />} />
          <Route path="/songs/:songId/full-recording" element={<FullRecordingPage />} />
          <Route path="/songs/:songId/reference" element={<ReferenceTrackPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </ServicesProvider>
  )
}

import { HashRouter, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import TemplatesPage from './pages/TemplatesPage'
import EditorPage from './pages/EditorPage'
import { Toast } from './components/common/Common'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/templates" element={<TemplatesPage />} />
        <Route path="/editor" element={<EditorPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      <Toast />
    </HashRouter>
  )
}

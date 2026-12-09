import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import ObrasPage from './pages/ObrasPage'
import SubastaDetallePage from './pages/SubastaDetallePage'
import SubastasPage from './pages/SubastasPage'
import UsuariosPage from './pages/UsuariosPage'
import './App.css'

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/obras" replace />} />
          <Route path="/obras" element={<ObrasPage />} />
          <Route path="/subastas" element={<SubastasPage />} />
          <Route path="/subastas/:id" element={<SubastaDetallePage />} />
          <Route path="/usuarios" element={<UsuariosPage />} />
          <Route path="*" element={<Navigate to="/obras" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
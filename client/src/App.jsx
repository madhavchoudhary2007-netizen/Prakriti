import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Plants from './pages/Plants';
import PlantView from './pages/PlantView';
import Chat from './pages/Chat';
import About from './pages/About';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/plants" element={<Plants />} />
          <Route path="/plants/:id" element={<PlantView />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>
      <footer className="bg-leaf-900 text-leaf-100 py-6">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm">
          <p className="font-display text-lg mb-1">Prakriti</p>
          <p className="text-leaf-300">AI-Powered Ethnobotanical Knowledge System for Indian Flora</p>
          <p className="text-leaf-400 mt-2">VIT Vellore &mdash; BACSE191 Multidisciplinary Project</p>
        </div>
      </footer>
    </div>
  );
}

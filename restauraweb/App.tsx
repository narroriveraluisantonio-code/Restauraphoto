import React from 'react';
import ImageProcessor from './components/ImageProcessor';
import { Header } from './components/Header';
import { Footer } from './components/Footer';

const App: React.FC = () => {
  return (
    <div className="min-h-screen animated-gradient text-white flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-6xl mx-auto">
        <Header />
        <main className="mt-8">
          <ImageProcessor />
        </main>
        <Footer />
      </div>
    </div>
  );
};

// Inject CSS for the animated background
const style = document.createElement('style');
style.innerHTML = `
@keyframes gradient-animation {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
.animated-gradient {
  background: linear-gradient(-45deg, #0f172a, #111827, #0369a1, #1e40af);
  background-size: 400% 400%;
  animation: gradient-animation 18s ease infinite;
}
`;
document.head.appendChild(style);


export default App;
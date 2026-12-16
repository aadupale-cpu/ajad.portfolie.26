import { useEffect } from 'react';
import plannerMarkup from './markup/plannerMarkup.html?raw';
import { initPlanner } from './engine/initPlanner.js';

export default function App() {
  useEffect(() => {
    initPlanner();
  }, []);

  return (
    <div
      className="w-full h-full"
      dangerouslySetInnerHTML={{ __html: plannerMarkup }}
    />
  );
}

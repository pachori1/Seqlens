import { BrowserRouter, Routes, Route } from 'react-router-dom';
import * as RadixTooltip from '@radix-ui/react-tooltip';
import {
  LandingPage,
  AppPage,
  TemplatesPage,
  LibraryPage,
  NotFoundPage
} from '@/pages';

export default function App() {
  return (
    <RadixTooltip.Provider delayDuration={400}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<AppPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </RadixTooltip.Provider>
  );
}

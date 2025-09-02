'use client';

import { Provider } from 'react-redux';
import { store } from '@/lib/store/store';
import { DashboardGrid } from './components/dashboard/DashboardGrid';
import { Header } from './components/common/Header';
import { ThemeProvider } from './components/common/ThemeProvider';

export default function Home() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <div className="min-h-screen bg-background">
          <Header />
          <main>
            <DashboardGrid />
          </main>
        </div>
      </ThemeProvider>
    </Provider>
  );
}
import React, { useState } from 'react';
import { BarChart3, Sun, Moon, Database } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/lib/store/store';
import { toggleTheme } from '@/lib/store/dashboardSlice';
import { CacheManager } from './CacheManager';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';

export function Header() {
  const dispatch = useDispatch();
  const theme = useSelector((state: RootState) => state.dashboard.theme);
  const widgetCount = useSelector((state: RootState) => state.dashboard.widgets.length);

  return (
    <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 bg-white dark:bg-gray-900">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">FinBoard</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {widgetCount} active widget{widgetCount !== 1 ? 's' : ''} • Real-time data
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Dialog>
            <DialogTrigger asChild>
              <button
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                title="Cache Management"
              >
                <Database className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Cache Management</DialogTitle>
              </DialogHeader>
              <CacheManager />
            </DialogContent>
          </Dialog>
          
          <button
            onClick={() => dispatch(toggleTheme())}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? (
              <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            ) : (
              <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
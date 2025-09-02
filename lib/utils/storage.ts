import { Widget } from '@/lib/types/dashboard';

const STORAGE_KEYS = {
  WIDGETS: 'finboard_widgets',
  THEME: 'finboard_theme',
  CONFIG: 'finboard_config',
};

export const StorageManager = {
  saveWidgets: (widgets: Widget[]) => {
    localStorage.setItem(STORAGE_KEYS.WIDGETS, JSON.stringify(widgets));
  },

  loadWidgets: (): Widget[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.WIDGETS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  },

  saveTheme: (theme: string) => {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  },

  loadTheme: (): string => {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  },

  exportConfig: () => {
    const widgets = StorageManager.loadWidgets();
    const theme = StorageManager.loadTheme();
    return JSON.stringify({ widgets, theme }, null, 2);
  },

  importConfig: (configString: string) => {
    try {
      const config = JSON.parse(configString);
      if (config.widgets) StorageManager.saveWidgets(config.widgets);
      if (config.theme) StorageManager.saveTheme(config.theme);
      return true;
    } catch {
      return false;
    }
  },
};
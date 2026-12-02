import React from 'react';
import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import DashboardPage from '../pages/DashboardPage';
import LiveInspectionPage from '../pages/LiveInspectionPage';
import InspectionHistoryPage from '../pages/InspectionHistoryPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import SystemMonitoringPage from '../pages/SystemMonitoringPage';
import SettingsPage from '../pages/SettingsPage';
import AlertsPage from '../pages/AlertsPage';
import NotFoundPage from '../pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <DashboardPage />
      },
      {
        path: 'inspection',
        element: <LiveInspectionPage />
      },
      {
        path: 'history',
        element: <InspectionHistoryPage />
      },
      {
        path: 'alerts',
        element: <AlertsPage />
      },
      {
        path: 'analytics',
        element: <AnalyticsPage />
      },
      {
        path: 'monitoring',
        element: <SystemMonitoringPage />
      },
      {
        path: 'settings',
        element: <SettingsPage />
      },
      {
        path: '*',
        element: <NotFoundPage />
      }
    ]
  }
]);

export default router;

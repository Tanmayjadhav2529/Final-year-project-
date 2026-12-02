import React from 'react';
import { RouterProvider } from 'react-router-dom';
import router from './router';
import { SystemProvider } from '../context/SystemContext';
import { InspectionProvider } from '../context/InspectionContext';
import { AlertProvider } from '../context/AlertContext';

export default function App() {
  return (
    <SystemProvider>
      <InspectionProvider>
        <AlertProvider>
          <RouterProvider router={router} />
        </AlertProvider>
      </InspectionProvider>
    </SystemProvider>
  );
}

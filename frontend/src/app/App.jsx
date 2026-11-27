import React from 'react';
import { RouterProvider } from 'react-router-dom';
import router from './router';
import { SystemProvider } from '../context/SystemContext';
import { InspectionProvider } from '../context/InspectionContext';

export default function App() {
  return (
    <SystemProvider>
      <InspectionProvider>
        <RouterProvider router={router} />
      </InspectionProvider>
    </SystemProvider>
  );
}

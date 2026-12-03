import React from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DashboardApp } from './DashboardApp';
import './admin.css';

const rootEl = document.getElementById('admin-root');
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <ErrorBoundary>
        <DashboardApp />
      </ErrorBoundary>
    </React.StrictMode>
  );
}

import { BrowserRouter } from 'react-router-dom';
import { AdminAnnouncementsProvider } from './context/AdminAnnouncementsContext';
import { AdminApplicationsProvider } from './context/AdminApplicationsContext';
import { AdminCompaniesProvider } from './context/AdminCompaniesContext';
import { AdminInterviewsProvider } from './context/AdminInterviewsContext';
import { AdminJobsProvider } from './context/AdminJobsContext';
import { AdminNotificationsProvider } from './context/AdminNotificationsContext';
import { AdminPlacementsProvider } from './context/AdminPlacementsContext';
import { AdminStudentsProvider } from './context/AdminStudentsContext';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { PortalProvider } from './context/PortalContext';
import { StudentProfileProvider } from './context/StudentProfileContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppErrorBoundary } from './components/common/AppErrorBoundary';
import { FloatingNotificationProvider } from './components/notifications/NotificationProvider';
import { AuthRoutes } from './routes/AuthRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <FloatingNotificationProvider>
          <AuthProvider>
            <NotificationProvider>
              <StudentProfileProvider>
                <PortalProvider>
                  <AdminStudentsProvider>
                    <AdminCompaniesProvider>
                      <AdminJobsProvider>
                        <AdminApplicationsProvider>
                          <AdminInterviewsProvider>
                            <AdminPlacementsProvider>
                              <AdminAnnouncementsProvider>
                                <AdminNotificationsProvider>
                                  <AppErrorBoundary>
                                    <AuthRoutes />
                                  </AppErrorBoundary>
                                </AdminNotificationsProvider>
                              </AdminAnnouncementsProvider>
                            </AdminPlacementsProvider>
                          </AdminInterviewsProvider>
                        </AdminApplicationsProvider>
                      </AdminJobsProvider>
                    </AdminCompaniesProvider>
                  </AdminStudentsProvider>
                </PortalProvider>
              </StudentProfileProvider>
            </NotificationProvider>
          </AuthProvider>
        </FloatingNotificationProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

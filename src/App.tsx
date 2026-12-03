import { Route, Routes } from 'react-router';
import { Loading } from './components/ui';
import { RequireRole } from './lib/auth';
import { DirectoryProvider } from './lib/directory';
import { Appointments, BookVisit } from './patient/Appointments';
import { Home as PatientHome } from './patient/Home';
import { Messages } from './patient/Messages';
import { PatientLayout } from './patient/PatientLayout';
import { Records } from './patient/Records';
import { Calendar } from './provider/Calendar';
import { ProviderHome } from './provider/Home';
import { ProviderMessages } from './provider/Messages';
import { PatientChart } from './provider/PatientChart';
import { Patients } from './provider/Patients';
import { ProviderLayout } from './provider/ProviderLayout';
import { Recovery } from './patient/recovery';
import { Settings } from './patient/Settings';
import { VisitPrepForm, VisitPrepIndex } from './patient/VisitPrep';
import { About } from './site/About';
import { Accessibility, NotFound, Privacy, Terms } from './site/Legal';
import { Contact } from './site/Contact';
import { Home } from './site/Home';
import { Login, ProviderLogin, SignUp } from './site/Auth';
import { SiteLayout } from './site/SiteLayout';

const boot = (
  <div className="app app-boot">
    <Loading lines={4} />
  </div>
);

export function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<SignUp />} />
        <Route path="provider/login" element={<ProviderLogin />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="accessibility" element={<Accessibility />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route
        path="app"
        element={
          <RequireRole role="patient">
            <DirectoryProvider fallback={boot}>
              <PatientLayout />
            </DirectoryProvider>
          </RequireRole>
        }
      >
        <Route index element={<PatientHome />} />
        <Route path="recovery" element={<Recovery />} />
        <Route path="visit-prep" element={<VisitPrepIndex />} />
        <Route path="visit-prep/:appointmentId" element={<VisitPrepForm />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="appointments/book" element={<BookVisit />} />
        <Route path="records" element={<Records />} />
        <Route path="messages" element={<Messages />} />
        <Route path="messages/:threadId" element={<Messages />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route
        path="provider"
        element={
          <RequireRole role="provider">
            <DirectoryProvider fallback={boot}>
              <ProviderLayout />
            </DirectoryProvider>
          </RequireRole>
        }
      >
        <Route index element={<ProviderHome />} />
        <Route path="patients" element={<Patients />} />
        <Route path="patients/:patientId" element={<PatientChart />} />
        <Route path="appointments" element={<Calendar />} />
        <Route path="messages" element={<ProviderMessages />} />
        <Route path="messages/:threadId" element={<ProviderMessages />} />
      </Route>
    </Routes>
  );
}

import { Route, Routes } from 'react-router';
import { RequireRole } from './lib/auth';
import { About } from './site/About';
import { Accessibility, NotFound, Privacy, Terms } from './site/Legal';
import { Contact } from './site/Contact';
import { Home } from './site/Home';
import { Login, ProviderLogin, SignUp } from './site/Auth';
import { SiteLayout } from './site/SiteLayout';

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
      <Route path="app/*" element={<RequireRole role="patient"><p>Patient portal</p></RequireRole>} />
      <Route path="provider/*" element={<RequireRole role="provider"><p>Provider portal</p></RequireRole>} />
    </Routes>
  );
}

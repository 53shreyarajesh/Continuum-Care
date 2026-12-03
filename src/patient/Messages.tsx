import { Inbox } from '../app/Inbox';
import { useTitle } from '../components/ui';
import { useDirectory } from '../lib/directory';
import { usePatient } from './PatientLayout';

export function Messages() {
  useTitle('Messages');
  const { patient, appointments, refresh } = usePatient();
  const dir = useDirectory();
  // Your care team: your own doctor first, then anyone you have a visit with.
  const ids = [...new Set([patient.primaryClinicianId, ...appointments.map((a) => a.clinicianId)])].filter(Boolean);
  const recipients = ids
    .map((id) => dir.clinician(id))
    .filter((c) => !!c)
    .map((c) => ({ id: c.id, name: c.name, note: c.id === patient.primaryClinicianId ? 'your doctor' : c.specialty.toLowerCase() }));

  return (
    <Inbox
      role="patient"
      userId={patient.id}
      basePath="/app/messages"
      recipients={recipients}
      nameFor={(t) => dir.clinicianName(t.clinicianId)}
      lede="A private line to your care team for things that can wait a day or two. For anything urgent, call. In an emergency, call 911."
      onChange={refresh}
    />
  );
}

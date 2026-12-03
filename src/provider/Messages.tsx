import { Inbox } from '../app/Inbox';
import { useTitle } from '../components/ui';
import { ageFrom } from '../lib/dates';
import { fullName, useProvider } from './ProviderLayout';

export function ProviderMessages() {
  useTitle('Messages');
  const { clinician, patients, patientName, refresh } = useProvider();
  const recipients = [...patients]
    .sort((a, b) => a.lastName.localeCompare(b.lastName))
    .map((p) => ({ id: p.id, name: fullName(p), note: `${ageFrom(p.dateOfBirth)}, ${p.mrn}` }));

  return (
    <Inbox
      role="provider"
      userId={clinician.id}
      basePath="/provider/messages"
      recipients={recipients}
      nameFor={(t) => patientName(t.patientId)}
      lede="Questions and updates from your patients. Most can wait a day; anything urgent, they are told to call."
      onChange={refresh}
    />
  );
}

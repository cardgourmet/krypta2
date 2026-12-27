import { Button, Group, Modal, Stack, Textarea } from '@mantine/core';
import { useLocation } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/parcels/auth/AuthContext.ts';
import { capitalizeFirstLetter } from '@/parcels/capitalizeFirstLetter.ts';
import { GourmetSelect } from '@/parcels/generic/mantine/GourmetSelect/GourmetSelect.tsx';
import { GourmetText } from '@/parcels/generic/mantine/GourmetText.tsx';
import { ReportSentNotification } from '@/parcels/notification/ReportSentNotification.tsx';
import { sendErrorNotification } from '@/parcels/notification/sendErrorNotification.tsx';
import { sendNotification } from '@/parcels/notification/sendNotification.ts';
import { type CreateUserReportRequest, createUserReport, type DataIssueReport } from '@/parcels/reports/api.ts';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation.ts';

const subjects = ['name', 'text', 'image', 'mechanic', 'legality', 'ruling', 'related', 'other'];
const severities = ['unknown', 'minor', 'medium', 'major'];

type ReportPrintModalProps = {
  onClose: () => void;
  opened: boolean;
  printId: string;
  tcg: Tcg;
};

// TODO: migrate to the new design system once there is a modal component
export const ReportPrintModal = ({ onClose, opened, printId, tcg }: ReportPrintModalProps) => {
  const { t } = useTranslation('details', { keyPrefix: 'report' });

  return (
    <Modal closeOnClickOutside={false} onClose={onClose} opened={opened} title={t('title')}>
      {/* Mantine unmounts the content while closed, so the form state is reset for every report */}
      <ReportPrintForm onClose={onClose} printId={printId} tcg={tcg} />
    </Modal>
  );
};

const ReportPrintForm = ({ onClose, printId, tcg }: Omit<ReportPrintModalProps, 'opened'>) => {
  const { t } = useTranslation('details', { keyPrefix: 'report' });
  const { user } = useAuth();
  const location = useLocation();

  const [report, setReport] = useState<CreateUserReportRequest>({ severity: 'unknown', subject: 'other' });

  const sendReport = async () => {
    if (user?.state !== 'verified') return;

    const response = await createUserReport(
      user.id,
      tcg,
      'print',
      printId,
      `https://cardgourmet.com${location.href}`,
      report,
    );
    if (response.error) {
      sendErrorNotification(response.error);
      return;
    }

    onClose();
    sendNotification('success', <ReportSentNotification />);
  };

  return (
    <Stack>
      <GourmetSelect
        data={subjects.map((subject) => ({ label: capitalizeFirstLetter(subject), value: subject }))}
        label={t('form.subject')}
        onChange={(subject) => setReport({ ...report, subject: subject ?? undefined })}
        value={report.subject}
      />
      <GourmetSelect
        data={severities.map((severity) => ({ label: t(`form.severity.${severity}`), value: severity }))}
        label={t('form.severity.title')}
        onChange={(severity) => setReport({ ...report, severity: severity as DataIssueReport['severity'] })}
        value={report.severity}
      />

      <Textarea
        autosize
        label={t('form.note.title')}
        maxRows={4}
        minRows={4}
        onChange={(event) => setReport({ ...report, note: event.currentTarget.value ?? undefined })}
        placeholder={t('form.note.placeholder')}
        required
        value={report.note}
      />

      <Group justify="end">
        <Button color="var(--gourmet-neutral-7)" onClick={onClose}>
          <GourmetText c="var(--gourmet-neutral-1)" cgmff="ui">
            {t('form.cancel')}
          </GourmetText>
        </Button>
        <Button color="var(--gourmet-blue-1)" disabled={(report.note?.length ?? 0) === 0} onClick={sendReport}>
          <GourmetText c="var(--gourmet-neutral-1)" cgmff="ui" fw={500}>
            {t('form.sendReport')}
          </GourmetText>
        </Button>
      </Group>
    </Stack>
  );
};

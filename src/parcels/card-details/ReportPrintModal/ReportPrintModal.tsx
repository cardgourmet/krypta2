import { IconFlag } from '@tabler/icons-react';
import { useLocation } from '@tanstack/react-router';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/parcels/auth/AuthContext.ts';
import { capitalizeFirstLetter } from '@/parcels/capitalizeFirstLetter.ts';
import { FeaturedIcon } from '@/parcels/generic/FeaturedIcon/FeaturedIcon';
import { Select } from '@/parcels/generic/Select/Select';
import { Textarea } from '@/parcels/generic/Textarea/Textarea';
import { Modal } from '@/parcels/modals/Modal';
import type { ExtendModalProps } from '@/parcels/modals/types';
import { ReportSentNotification } from '@/parcels/notification/ReportSentNotification.tsx';
import { sendErrorNotification } from '@/parcels/notification/sendErrorNotification.tsx';
import { sendNotification } from '@/parcels/notification/sendNotification.ts';
import { type CreateUserReportRequest, createUserReport, type DataIssueReport } from '@/parcels/reports/api.ts';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation.ts';
import styles from './ReportPrintModal.module.css';

const subjects = ['name', 'text', 'image', 'mechanic', 'legality', 'ruling', 'related', 'other'];
const severities = ['unknown', 'minor', 'medium', 'major'];

export type ReportPrintModalInnerProps = {
  printId: string;
  tcg: Tcg;
};

export const ReportPrintModal = ({
  innerProps: { printId, tcg },
  ...props
}: ExtendModalProps<ReportPrintModalInnerProps>) => {
  const { t } = useTranslation('details', { keyPrefix: 'report' });
  const { user } = useAuth();
  const location = useLocation();

  const [report, setReport] = useState<CreateUserReportRequest>({ severity: 'unknown', subject: 'other' });
  const [isSending, setSending] = useState(false);
  const hasNote = (report.note?.trim().length ?? 0) > 0;

  const close = () => {
    props.onReject?.();
    props.onClose?.();
  };

  const sendReport = async (event: FormEvent) => {
    event.preventDefault();
    if (user?.state !== 'verified' || !hasNote) return;

    setSending(true);
    const response = await createUserReport(
      user.id,
      tcg,
      'print',
      printId,
      `https://cardgourmet.com${location.href}`,
      report,
    );
    setSending(false);

    if (response.error) {
      sendErrorNotification(response.error);
      return;
    }

    sendNotification('success', <ReportSentNotification />);
    props.onResolve?.(undefined);
    props.onClose?.();
  };

  return (
    <Modal {...props}>
      <form onSubmit={sendReport} style={{ display: 'contents' }}>
        <Modal.Content>
          <FeaturedIcon size="md" variant="secondary">
            <IconFlag />
          </FeaturedIcon>

          <Modal.Title>{t('title')}</Modal.Title>

          <div className={styles.fields}>
            <Select
              data={subjects.map((subject) => ({ label: capitalizeFirstLetter(subject), value: subject }))}
              label={t('form.subject')}
              onChange={(subject) => setReport({ ...report, subject: subject ?? undefined })}
              value={report.subject}
            />

            <Select
              data={severities.map((severity) => ({ label: t(`form.severity.${severity}`), value: severity }))}
              label={t('form.severity.title')}
              onChange={(severity) => setReport({ ...report, severity: severity as DataIssueReport['severity'] })}
              value={report.severity}
            />

            <Textarea
              label={t('form.note.title')}
              onChange={(event) => setReport({ ...report, note: event.currentTarget.value })}
              placeholder={t('form.note.placeholder')}
              required
              value={report.note ?? ''}
            />
          </div>
        </Modal.Content>

        <Modal.Footer>
          <Modal.SecondaryButton onClick={close} type="button">
            {t('form.cancel')}
          </Modal.SecondaryButton>
          <Modal.PrimaryButton disabled={!hasNote || isSending} type="submit">
            {t('form.sendReport')}
          </Modal.PrimaryButton>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

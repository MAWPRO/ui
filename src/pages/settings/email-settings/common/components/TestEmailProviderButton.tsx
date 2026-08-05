/**
 * Invoice Ninja (https://invoiceninja.com).
 *
 * @link https://github.com/invoiceninja/invoiceninja source repository
 *
 * @copyright Copyright (c) 2026. Invoice Ninja LLC (https://invoiceninja.com)
 *
 * @license https://www.elastic.co/licensing/elastic-license
 */

import { endpoint } from '$app/common/helpers';
import { request } from '$app/common/helpers/request';
import { toast } from '$app/common/helpers/toast/toast';
import { useCompanyChanges } from '$app/common/hooks/useCompanyChanges';
import { Element } from '$app/components/cards';
import { Button } from '$app/components/forms';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Sends a real test email through whichever provider is currently selected
 * (or the server's default/.env mailer, for the 'default' method) and
 * surfaces a pass/fail toast with the actual reason on failure — the
 * counterpart to SMTPMailDriver's test button, for the non-SMTP providers
 * that previously had no way to verify their settings before a real
 * invoice email silently failed.
 */
export function TestEmailProviderButton() {
  const [t] = useTranslation();

  const company = useCompanyChanges();

  const [isFormBusy, setIsFormBusy] = useState<boolean>(false);

  const handleTestConfiguration = () => {
    if (isFormBusy) {
      return;
    }

    const method = company?.settings.email_sending_method || 'default';

    toast.processing();
    setIsFormBusy(true);

    request('POST', endpoint('/api/v1/email_provider/check'), {
      email_sending_method: method,
      mailgun_secret: company?.settings.mailgun_secret || '',
      mailgun_domain: company?.settings.mailgun_domain || '',
      mailgun_endpoint: company?.settings.mailgun_endpoint || 'api.mailgun.net',
      postmark_secret: company?.settings.postmark_secret || '',
      brevo_secret: company?.settings.brevo_secret || '',
      ses_access_key: company?.settings.ses_access_key || '',
      ses_secret_key: company?.settings.ses_secret_key || '',
      ses_region: company?.settings.ses_region || '',
      ses_topic_arn: company?.settings.ses_topic_arn || '',
    })
      .then((response) => toast.success(response.data.message))
      .finally(() => setIsFormBusy(false));
  };

  return (
    <Element pushContentToRight>
      <Button
        behavior="button"
        onClick={handleTestConfiguration}
        disableWithoutIcon
        disabled={isFormBusy}
      >
        {t('send_test_email')}
      </Button>
    </Element>
  );
}

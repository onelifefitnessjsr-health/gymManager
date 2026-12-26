import { useUser } from '@/app/context/useUser';
import { SheetField, SHEET_INPUT_CLASS } from '@/components/ui/SheetForm';
import StaffDateInput from '@/components/ui/StaffDateInput';
import { gymDay } from '@/utils/plans';
import { paymentMethodOptions } from '@/config/subscriptions.config';
import { useQuery } from '@tanstack/react-query';
import { invoiceOptions } from '@/api/invoices';

export default function PaymentFields({ isNewMember = false }) {
  const { user, scope } = useUser();
  const today = gymDay();
  const options = useQuery({ queryKey: ['invoiceOptions', scope], queryFn: invoiceOptions, enabled: user.role === 'admin' });
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <SheetField label="Payment method" required>
        <select name="paymentMethod" required defaultValue="" className={SHEET_INPUT_CLASS}>
          <option value="" disabled>Select a method</option>
          {Object.entries(paymentMethodOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </SheetField>
      {user.role === 'admin' && (
        <StaffDateInput label="Transaction date" name="transactionDate" required max={today} defaultValue={today} />
      )}
      {user.role === 'admin' && (
        <div className="sm:col-span-2">
          <SheetField label="WhatsApp consent" required={isNewMember}>
            <select className={SHEET_INPUT_CLASS} name="whatsappConsent" required={isNewMember} defaultValue="">
              {isNewMember
                ? <option value="" disabled>Select consent</option>
                : <option value="">Keep current preference</option>}
              <option value="yes">Member agreed to updates and invoices</option>
              {options.data?.enabled && <option value="once">Send this invoice only with consent</option>}
              <option value="no">{isNewMember ? 'Do not send WhatsApp messages' : 'Stop WhatsApp messages'}</option>
            </select>
          </SheetField>
          <p className="mt-1 text-xs text-zinc-600">Includes membership confirmations, invoices and expiry notices. Only record consent for the saved number.</p>
        </div>
      )}
    </div>
  );
}

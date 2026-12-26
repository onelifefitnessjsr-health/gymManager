import { useId } from 'react';
import { SHEET_INPUT_CLASS, SHEET_LABEL_CLASS } from '@/components/ui/SheetForm';
import StaffDateInput from '@/components/ui/StaffDateInput';
import { gymDay } from '@/utils/plans';
import { gymTimeLabels } from '@/config/member.config';

export default function MemberDetailsFields({
  values, onChange, errors = {}, phoneField = 'phone_number',
  inputClass = SHEET_INPUT_CLASS, labelClass = SHEET_LABEL_CLASS, compact = false, nativeDate = false,
}) {
  const id = useId();
  function field(name, label, { required = false, type = 'text', options, ...attributes } = {}) {
    const error = errors[name];
    const staffDate = type === 'date' && !nativeDate;
    const span = name === 'address' ? 'col-span-full'
      : compact && (staffDate || ['name', 'email'].includes(name)) ? 'col-span-full sm:col-span-1' : '';
    const props = {
      ...attributes, name, id: id + name, required,
      value: name === 'dob' ? values.dob?.slice(0, 10) || '' : values[name] || '',
      className: inputClass, 'aria-invalid': error ? true : undefined,
      'aria-describedby': error ? id + name + '-error' : undefined,
    };
    return (
      <div className={`min-w-0 ${span}`}>
        {staffDate ? (
          <StaffDateInput {...props} label={label} labelClass={labelClass}
            onDateChange={value => onChange({ target: { name, value } })} />
        ) : <>
          <label htmlFor={props.id} className={labelClass}>{label}{required && ' *'}</label>
          {options ? (
            <select {...props} onChange={onChange}>
              <option value="">{required ? 'Select' : 'Optional'}</option>
              {options.map(([value, title]) => <option key={value} value={value}>{title}</option>)}
            </select>
          ) : name === 'address' ? <textarea {...props} onChange={onChange} rows={2}/> : <input {...props} onChange={onChange} type={type}/>}
        </>}
        {error && <p role="alert" id={id + name + '-error'} className="mt-1 text-sm text-red-500">{error}</p>}
      </div>
    );
  }
  return (
    <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2${compact ? ' min-[360px]:grid-cols-2' : ''}`}>
      {field('name', 'Full name', { required: true, maxLength: 120, autoComplete: 'name' })}
      {field('gender', 'Gender', {
        required: true,
        options: ['Male', 'Female', 'Couple', 'Other', 'Prefer not to say'].map(value => [value, value]),
      })}
      {field(phoneField, 'Mobile number', {
        type: 'tel', inputMode: 'numeric', maxLength: 10, pattern: '[0-9]{10}', autoComplete: 'tel-national',
      })}
      {field('email', 'Email', { type: 'email', maxLength: 254, autoComplete: 'email' })}
      {field('dob', 'Date of birth', { type: 'date', min: '1900-01-01', max: gymDay() })}
      {field('gym_time', 'Gym time', { options: Object.entries(gymTimeLabels) })}
      {field('address', 'Address', { required: true, maxLength: 500, autoComplete: 'street-address' })}
    </div>
  );
}

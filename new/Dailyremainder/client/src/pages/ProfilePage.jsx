import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../hooks/useAuth.js';

const TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Europe/London',
  'America/New_York',
  'America/Los_Angeles',
  'UTC',
];

const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'];

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [status, setStatus] = useState('idle');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: user?.name,
      timezone: user?.timezone,
      currency: user?.currency,
      preferredReminderTime: user?.preferredReminderTime,
      morningBriefingTime: user?.morningBriefingTime,
      dailyReviewTime: user?.dailyReviewTime,
    },
  });

  const onSubmit = async (values) => {
    setStatus('idle');
    try {
      await updateProfile(values);
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Profile & Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Your timezone and reminder times control when the agent contacts you.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5">
        <div>
          <label className="label" htmlFor="name">Name</label>
          <input id="name" className="input-field" {...register('name', { required: true })} />
          {errors.name && <p className="mt-1 text-xs text-red-600">Name is required</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="timezone">Timezone</label>
            <select id="timezone" className="input-field" {...register('timezone')}>
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="currency">Currency</label>
            <select id="currency" className="input-field" {...register('currency')}>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="morningBriefingTime">Morning briefing</label>
            <input
              id="morningBriefingTime"
              type="time"
              className="input-field"
              {...register('morningBriefingTime')}
            />
          </div>
          <div>
            <label className="label" htmlFor="preferredReminderTime">Default reminder time</label>
            <input
              id="preferredReminderTime"
              type="time"
              className="input-field"
              {...register('preferredReminderTime')}
            />
          </div>
          <div>
            <label className="label" htmlFor="dailyReviewTime">Daily review</label>
            <input
              id="dailyReviewTime"
              type="time"
              className="input-field"
              {...register('dailyReviewTime')}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? 'Saving…' : 'Save changes'}
          </button>
          {status === 'saved' && <span className="text-sm text-emerald-600">Saved</span>}
          {status === 'error' && <span className="text-sm text-red-600">Could not save changes</span>}
        </div>
      </form>
    </div>
  );
}

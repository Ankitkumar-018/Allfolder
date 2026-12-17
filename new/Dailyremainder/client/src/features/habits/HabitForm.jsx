import { useForm } from 'react-hook-form';

export function HabitForm({ onSubmit, onCancel }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { name: '', category: 'EXERCISE', targetFrequency: 5, preferredTime: '18:00', duration: 30 },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label" htmlFor="name">Habit</label>
        <input
          id="name"
          className="input-field"
          placeholder="Gym, Chanting, Meditation…"
          {...register('name', { required: 'Name is required' })}
        />
        {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="category">Category</label>
          <select id="category" className="input-field" {...register('category')}>
            <option value="EXERCISE">Exercise</option>
            <option value="SPIRITUAL">Spiritual</option>
            <option value="OTHER">Other</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="preferredTime">Time</label>
          <input id="preferredTime" type="time" className="input-field" {...register('preferredTime')} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="duration">Duration (min)</label>
          <input id="duration" type="number" min={1} className="input-field" {...register('duration', { valueAsNumber: true })} />
        </div>
        <div>
          <label className="label" htmlFor="targetFrequency">Times / week</label>
          <input id="targetFrequency" type="number" min={1} max={7} className="input-field" {...register('targetFrequency', { valueAsNumber: true })} />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? 'Saving…' : 'Save habit'}
        </button>
      </div>
    </form>
  );
}

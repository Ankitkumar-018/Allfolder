import { useForm } from 'react-hook-form';
import dayjs from 'dayjs';

export function OfficeTaskForm({ onSubmit, onCancel, defaultValues }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: defaultValues || {
      title: '',
      description: '',
      priority: 'MEDIUM',
      deadline: dayjs().hour(17).minute(0).format('YYYY-MM-DDTHH:mm'),
      estimatedMinutes: 60,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label" htmlFor="title">Task</label>
        <input
          id="title"
          className="input-field"
          placeholder="Complete Student Dashboard"
          {...register('title', { required: 'Title is required' })}
        />
        {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
      </div>

      <div>
        <label className="label" htmlFor="description">Description</label>
        <textarea id="description" rows={2} className="input-field" {...register('description')} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="priority">Priority</label>
          <select id="priority" className="input-field" {...register('priority')}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="estimatedMinutes">Estimated (min)</label>
          <input
            id="estimatedMinutes"
            type="number"
            min={0}
            className="input-field"
            {...register('estimatedMinutes', { valueAsNumber: true })}
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="deadline">Deadline</label>
        <input
          id="deadline"
          type="datetime-local"
          className="input-field"
          {...register('deadline', { required: 'Deadline is required' })}
        />
        {errors.deadline && <p className="mt-1 text-xs text-red-600">{errors.deadline.message}</p>}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? 'Saving…' : 'Save task'}
        </button>
      </div>
    </form>
  );
}

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export function LearningProgressChart({ topics }) {
  let completedSoFar = 0;
  const data = [...topics].sort((a, b) => a.day - b.day).map((t) => {
    if (t.status === 'COMPLETED') completedSoFar += 1;
    return { day: t.day, progress: Math.round((completedSoFar / topics.length) * 100) };
  });

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="progressFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
          <XAxis dataKey="day" tick={{ fontSize: 11 }} label={{ value: 'Day', position: 'insideBottom', offset: -2, fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} width={36} />
          <Tooltip formatter={(v) => `${v}%`} labelFormatter={(d) => `Day ${d}`} />
          <Area type="monotone" dataKey="progress" stroke="#6366f1" strokeWidth={2} fill="url(#progressFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

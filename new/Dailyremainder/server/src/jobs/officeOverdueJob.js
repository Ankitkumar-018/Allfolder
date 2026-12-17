import { markOverdueTasks } from '../services/officeTaskService.js';

/** Runs every 15 minutes. Flips open tasks whose deadline has passed to OVERDUE. */
export async function runOfficeOverdueSweep() {
  const count = await markOverdueTasks();
  if (count > 0) console.log(`[officeOverdueSweep] marked ${count} task(s) overdue`);
}

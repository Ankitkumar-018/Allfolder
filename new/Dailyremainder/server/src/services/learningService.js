import { LearningPlan } from '../models/LearningPlan.js';
import { LearningTopic } from '../models/LearningTopic.js';
import { LearningSession } from '../models/LearningSession.js';
import { ApiError } from '../utils/ApiError.js';
import { logActivity } from './activityLogService.js';
import { dayjs, todayKey, dayNumberSince } from '../utils/dateUtils.js';
import { buildStudyBreakdown } from '../utils/studyPlanBuilder.js';
import { CURRICULUM, ROADMAP_NAME } from './curriculum/mlDlRoadmap.js';

const TOTAL_DAYS = CURRICULUM.length;

export async function getActivePlan(userId) {
  return LearningPlan.findOne({ userId, status: 'ACTIVE' });
}

export async function startPlan(userId, { startDate } = {}) {
  const existing = await getActivePlan(userId);
  if (existing) {
    throw new ApiError(409, 'You already have an active learning plan');
  }

  const start = startDate ? dayjs(startDate) : dayjs();
  const target = start.add(TOTAL_DAYS - 1, 'day');

  const plan = await LearningPlan.create({
    userId,
    roadmapName: ROADMAP_NAME,
    startDate: start.toDate(),
    targetDate: target.toDate(),
    totalDays: TOTAL_DAYS,
    currentDay: 1,
    status: 'ACTIVE',
    progress: 0,
  });

  const topics = await LearningTopic.insertMany(
    CURRICULUM.map((entry) => ({
      userId,
      learningPlanId: plan._id,
      day: entry.day,
      phase: entry.phase,
      title: entry.title,
      subtopics: entry.subtopics,
      type: entry.type,
      hasMath: entry.hasMath,
      estimatedMinutes: entry.estimatedMinutes,
      status: 'NOT_STARTED',
    }))
  );

  await logActivity({ userId, action: 'learning_plan.started', entityType: 'LearningPlan', entityId: plan._id, metadata: { totalDays: TOTAL_DAYS } });
  return { plan, topics };
}

async function resolveCurrentDay(plan, tz) {
  const day = dayNumberSince(plan.startDate, tz);
  return Math.min(Math.max(day, 1), plan.totalDays);
}

export async function getTodayPlan(userId, tz) {
  const plan = await getActivePlan(userId);
  if (!plan) return null;

  const currentDay = await resolveCurrentDay(plan, tz);
  if (currentDay !== plan.currentDay) {
    plan.currentDay = currentDay;
    await plan.save();
  }

  const topic = await LearningTopic.findOne({ learningPlanId: plan._id, day: currentDay });
  if (!topic) return null;

  const date = todayKey(tz);
  let session = await LearningSession.findOne({ learningPlanId: plan._id, learningTopicId: topic._id });

  if (!session) {
    session = await LearningSession.create({
      userId,
      learningPlanId: plan._id,
      learningTopicId: topic._id,
      date,
      phase: topic.phase,
      topic: topic.title,
      subtopics: topic.subtopics,
      plannedMinutes: topic.estimatedMinutes,
      status: 'NOT_STARTED',
    });
  }

  const breakdown = buildStudyBreakdown(topic);

  const [completedTopics, previousIncomplete, weakSessions] = await Promise.all([
    LearningTopic.countDocuments({ learningPlanId: plan._id, status: 'COMPLETED' }),
    LearningTopic.find({
      learningPlanId: plan._id,
      day: { $lt: currentDay },
      status: { $in: ['NOT_STARTED', 'IN_PROGRESS', 'PARTIALLY_COMPLETED', 'NEEDS_REVISION'] },
    }).sort({ day: 1 }),
    LearningSession.find({ learningPlanId: plan._id, confidenceScore: { $lte: 2, $ne: null } }),
  ]);

  return {
    plan,
    currentDay,
    totalDays: plan.totalDays,
    topic,
    session,
    studyBreakdown: breakdown,
    completedTopics,
    remainingTopics: plan.totalDays - completedTopics,
    previousIncomplete,
    weakTopics: weakSessions.map((s) => ({ topic: s.topic, confidenceScore: s.confidenceScore })),
  };
}

export async function updateSession(userId, sessionId, payload) {
  const session = await LearningSession.findOne({ _id: sessionId, userId });
  if (!session) throw new ApiError(404, 'Learning session not found');

  const topic = await LearningTopic.findById(session.learningTopicId);

  Object.assign(session, {
    actualMinutes: payload.actualMinutes ?? session.actualMinutes,
    confidenceScore: payload.confidenceScore ?? session.confidenceScore,
    implementationCompleted: payload.implementationCompleted ?? session.implementationCompleted,
    practiceCompleted: payload.practiceCompleted ?? session.practiceCompleted,
    projectWorkCompleted: payload.projectWorkCompleted ?? session.projectWorkCompleted,
    notes: payload.notes ?? session.notes,
  });

  const requestedStatus = payload.status || session.status;
  session.status = deriveCompletionStatus(session, topic, requestedStatus);

  await session.save();

  if (topic) {
    topic.status = session.status;
    await topic.save();
    await recomputePlanProgress(session.learningPlanId);
  }

  await logActivity({ userId, action: 'learning_session.updated', entityType: 'LearningSession', entityId: session._id, metadata: { status: session.status } });
  return session;
}

/**
 * A topic is never marked COMPLETED just because time was spent (spec rule #5/#16).
 * It requires implementation + practice (+ project work if it's a project day) and a
 * confidence score of at least 3 ("basic" or better). Otherwise it's downgraded so the
 * user is prompted to revise rather than silently losing track of a gap.
 */
function deriveCompletionStatus(session, topic, requestedStatus) {
  if (requestedStatus !== 'COMPLETED') return requestedStatus;

  const requiresProjectWork = topic?.type === 'PROJECT';
  const meetsBar =
    session.implementationCompleted &&
    session.practiceCompleted &&
    (!requiresProjectWork || session.projectWorkCompleted) &&
    session.confidenceScore >= 3;

  return meetsBar ? 'COMPLETED' : 'NEEDS_REVISION';
}

async function recomputePlanProgress(learningPlanId) {
  const plan = await LearningPlan.findById(learningPlanId);
  if (!plan) return;

  const completed = await LearningTopic.countDocuments({ learningPlanId, status: 'COMPLETED' });
  plan.progress = Math.round((completed / plan.totalDays) * 100);
  if (completed >= plan.totalDays) plan.status = 'COMPLETED';
  await plan.save();
}

export async function getProgress(userId) {
  const plan = await getActivePlan(userId);
  if (!plan) return null;

  const topics = await LearningTopic.find({ learningPlanId: plan._id }).sort({ day: 1 });
  const byPhase = {};
  for (const t of topics) {
    byPhase[t.phase] ??= { total: 0, completed: 0, needsRevision: 0 };
    byPhase[t.phase].total += 1;
    if (t.status === 'COMPLETED') byPhase[t.phase].completed += 1;
    if (t.status === 'NEEDS_REVISION') byPhase[t.phase].needsRevision += 1;
  }

  const sessions = await LearningSession.find({ learningPlanId: plan._id });
  const totalMinutes = sessions.reduce((sum, s) => sum + (s.actualMinutes || 0), 0);
  const revisionTopics = topics.filter((t) => t.status === 'NEEDS_REVISION');

  return { plan, byPhase, totalMinutesLogged: totalMinutes, revisionTopics, topics };
}

export async function listSessions(userId, filters = {}) {
  const query = { userId };
  if (filters.from || filters.to) {
    query.date = {};
    if (filters.from) query.date.$gte = filters.from;
    if (filters.to) query.date.$lte = filters.to;
  }
  return LearningSession.find(query).sort({ date: -1 });
}

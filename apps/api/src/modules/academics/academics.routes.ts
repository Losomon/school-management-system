import { Router } from 'express';
import {
  academicYearListQuery,
  classListQuery,
  createAcademicYearSchema,
  createClassSchema,
  createGradeLevelSchema,
  createStreamSchema,
  createSubjectSchema,
  createTermSchema,
  gradeLevelListQuery,
  idParam,
  streamListQuery,
  subjectListQuery,
  termListQuery,
  updateAcademicYearSchema,
  updateClassSchema,
  updateGradeLevelSchema,
  updateStreamSchema,
  updateSubjectSchema,
  updateTermSchema,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './academics.service';

export const academicsRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });
const pageMeta = (req: { requestId?: string }, q: { page: number; page_size: number }, total: number) => ({
  request_id: req.requestId,
  page: q.page,
  page_size: q.page_size,
  total,
  total_pages: Math.ceil(total / q.page_size),
});

academicsRouter.get('/academic-years', requirePermission('academic.view'), validate(academicYearListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listAcademicYears(req.scopes!, q);
    res.json({ data: result.data, meta: pageMeta(req, q, result.total) });
  } catch (e) { next(e); }
});
academicsRouter.post('/academic-years', requirePermission('academic.create'), validate(createAcademicYearSchema), async (req, res, next) => {
  try {
    const row = await service.createAcademicYear(req.scopes!, req.body);
    await audit(req, { action: 'academic_year.create', resource: 'academic_year', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
academicsRouter.patch('/academic-years/:id', requirePermission('academic.update'), validate(idParam, 'params'), validate(updateAcademicYearSchema), async (req, res, next) => {
  try {
    const result = await service.updateAcademicYear(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'academic_year.update', resource: 'academic_year', resourceId: req.params.id!, oldValues: result.previous, newValues: result.row });
    res.json({ data: result.row, meta: meta(req) });
  } catch (e) { next(e); }
});
for (const [suffix, action, verb] of [
  ['activate', service.activateAcademicYear, 'activate'],
  ['close', service.closeAcademicYear, 'close'],
  ['archive', service.archiveAcademicYear, 'archive'],
] as const) {
  academicsRouter.post(`/academic-years/:id/${suffix}`, requirePermission('academic.update'), validate(idParam, 'params'), async (req, res, next) => {
    try {
      const row = await action(req.params.id!, req.scopes!);
      await audit(req, { action: `academic_year.${verb}`, resource: 'academic_year', resourceId: row.id, newValues: row });
      res.json({ data: row, meta: meta(req) });
    } catch (e) { next(e); }
  });
}

academicsRouter.get('/terms', requirePermission('academic.view'), validate(termListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listTerms(req.scopes!, q);
    res.json({ data: result.data, meta: pageMeta(req, q, result.total) });
  } catch (e) { next(e); }
});
academicsRouter.post('/terms', requirePermission('academic.create'), validate(createTermSchema), async (req, res, next) => {
  try {
    const row = await service.createTerm(req.scopes!, req.body);
    await audit(req, { action: 'term.create', resource: 'term', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
academicsRouter.patch('/terms/:id', requirePermission('academic.update'), validate(idParam, 'params'), validate(updateTermSchema), async (req, res, next) => {
  try {
    const result = await service.updateTerm(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'term.update', resource: 'term', resourceId: req.params.id!, oldValues: result.previous, newValues: result.row });
    res.json({ data: result.row, meta: meta(req) });
  } catch (e) { next(e); }
});
academicsRouter.post('/terms/:id/activate', requirePermission('academic.update'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    const row = await service.activateTerm(req.params.id!, req.scopes!);
    await audit(req, { action: 'term.activate', resource: 'term', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

academicsRouter.get('/grade-levels', requirePermission('academic.view'), validate(gradeLevelListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listGradeLevels(req.scopes!, q);
    res.json({ data: result.data, meta: pageMeta(req, q, result.total) });
  } catch (e) { next(e); }
});
academicsRouter.post('/grade-levels', requirePermission('academic.create'), validate(createGradeLevelSchema), async (req, res, next) => {
  try {
    const row = await service.createGradeLevel(req.scopes!, req.body);
    await audit(req, { action: 'grade_level.create', resource: 'grade_level', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
academicsRouter.patch('/grade-levels/:id', requirePermission('academic.update'), validate(idParam, 'params'), validate(updateGradeLevelSchema), async (req, res, next) => {
  try {
    const row = await service.updateGradeLevel(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'grade_level.update', resource: 'grade_level', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

academicsRouter.get('/streams', requirePermission('academic.view'), validate(streamListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listStreams(req.scopes!, q);
    res.json({ data: result.data, meta: pageMeta(req, q, result.total) });
  } catch (e) { next(e); }
});
academicsRouter.post('/streams', requirePermission('academic.create'), validate(createStreamSchema), async (req, res, next) => {
  try {
    const row = await service.createStream(req.scopes!, req.body);
    await audit(req, { action: 'stream.create', resource: 'stream', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
academicsRouter.patch('/streams/:id', requirePermission('academic.update'), validate(idParam, 'params'), validate(updateStreamSchema), async (req, res, next) => {
  try {
    const row = await service.updateStream(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'stream.update', resource: 'stream', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

academicsRouter.get('/subjects', requirePermission('subjects.view'), validate(subjectListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listSubjects(req.scopes!, q);
    res.json({ data: result.data, meta: pageMeta(req, q, result.total) });
  } catch (e) { next(e); }
});
academicsRouter.post('/subjects', requirePermission('subjects.create'), validate(createSubjectSchema), async (req, res, next) => {
  try {
    const row = await service.createSubject(req.scopes!, req.body);
    await audit(req, { action: 'subject.create', resource: 'subject', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
academicsRouter.patch('/subjects/:id', requirePermission('subjects.update'), validate(idParam, 'params'), validate(updateSubjectSchema), async (req, res, next) => {
  try {
    const row = await service.updateSubject(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'subject.update', resource: 'subject', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

academicsRouter.get('/classes', requirePermission('classes.view'), validate(classListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listClasses(req.scopes!, q);
    res.json({ data: result.data, meta: pageMeta(req, q, result.total) });
  } catch (e) { next(e); }
});
academicsRouter.post('/classes', requirePermission('classes.create'), validate(createClassSchema), async (req, res, next) => {
  try {
    const row = await service.createClass(req.scopes!, req.body);
    await audit(req, { action: 'class.create', resource: 'class', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
academicsRouter.patch('/classes/:id', requirePermission('classes.update'), validate(idParam, 'params'), validate(updateClassSchema), async (req, res, next) => {
  try {
    const row = await service.updateClass(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'class.update', resource: 'class', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

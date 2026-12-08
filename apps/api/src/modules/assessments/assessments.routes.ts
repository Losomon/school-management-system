import { Router } from 'express';
import {
  createAssessmentTargetSchema,
  createCompetencySchema,
  createRubricSchema,
  createStrandSchema,
  idParam,
  listQuery,
  reviewAssessmentTargetSchema,
  setRubricCriteriaSchema,
  submitAssessmentResultsSchema,
  updateCompetencySchema,
  updateRubricSchema,
  updateStrandSchema,
  type ListQuery,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './assessments.service';

export const assessmentsRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

assessmentsRouter.get('/strands', requirePermission('curriculum.view'), async (req, res, next) => {
  try {
    res.json({ data: await service.listStrands(req.scopes!, typeof req.query.learning_area_id === 'string' ? req.query.learning_area_id : undefined), meta: meta(req) });
  } catch (e) { next(e); }
});
assessmentsRouter.post('/strands', requirePermission('curriculum.create'), validate(createStrandSchema), async (req, res, next) => {
  try {
    const row = await service.createStrand(req.scopes!, req.body);
    await audit(req, { action: 'strand.create', resource: 'strand', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
assessmentsRouter.get('/learning-areas/:id/strands', requirePermission('curriculum.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.listStrands(req.scopes!, req.params.id!), meta: meta(req) });
  } catch (e) { next(e); }
});
assessmentsRouter.post('/learning-areas/:id/strands', requirePermission('curriculum.create'), validate(idParam, 'params'), validate(createStrandSchema), async (req, res, next) => {
  try {
    const body = { ...(req.body as object), learning_area_id: req.params.id! };
    const row = await service.createStrand(req.scopes!, body as never);
    await audit(req, { action: 'strand.create', resource: 'strand', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
assessmentsRouter.patch('/strands/:id', requirePermission('curriculum.update'), validate(idParam, 'params'), validate(updateStrandSchema), async (req, res, next) => {
  try {
    const row = await service.updateStrand(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'strand.update', resource: 'strand', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

assessmentsRouter.get('/competencies', requirePermission('curriculum.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listCompetencies(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
assessmentsRouter.post('/competencies', requirePermission('curriculum.create'), validate(createCompetencySchema), async (req, res, next) => {
  try {
    const row = await service.createCompetency(req.scopes!, req.body);
    await audit(req, { action: 'competency.create', resource: 'competency', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
assessmentsRouter.patch('/competencies/:id', requirePermission('curriculum.update'), validate(idParam, 'params'), validate(updateCompetencySchema), async (req, res, next) => {
  try {
    const row = await service.updateCompetency(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'competency.update', resource: 'competency', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

assessmentsRouter.get('/rubrics', requirePermission('rating_scales.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listRubrics(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
assessmentsRouter.post('/rubrics', requirePermission('rating_scales.create'), validate(createRubricSchema), async (req, res, next) => {
  try {
    const row = await service.createRubric(req.scopes!, req.body);
    await audit(req, { action: 'rubric.create', resource: 'rubric', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
assessmentsRouter.patch('/rubrics/:id', requirePermission('rating_scales.update'), validate(idParam, 'params'), validate(updateRubricSchema), async (req, res, next) => {
  try {
    const row = await service.updateRubric(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'rubric.update', resource: 'rubric', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
assessmentsRouter.put('/rubrics/:id/criteria', requirePermission('rating_scales.update'), validate(idParam, 'params'), validate(setRubricCriteriaSchema), async (req, res, next) => {
  try {
    const body = req.body as { criteria: { name: string; sequence?: number }[] };
    const data = await service.setRubricCriteria(req.params.id!, req.scopes!, body.criteria);
    await audit(req, { action: 'rubric.criteria.update', resource: 'rubric', resourceId: req.params.id!, newValues: data });
    res.json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});

assessmentsRouter.post('/assessment-targets', requirePermission('assessment_results.create'), validate(createAssessmentTargetSchema), async (req, res, next) => {
  try {
    const row = await service.createAssessmentTarget(req.scopes!, req.principal!, req.body);
    await audit(req, { action: 'assessment_target.create', resource: 'assessment_target', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
assessmentsRouter.get('/assessment-targets/:id/results', requirePermission('assessment_results.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getAssessmentResults(req.params.id!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
assessmentsRouter.put('/assessment-targets/:id/results', requirePermission('assessment_results.update'), validate(idParam, 'params'), validate(submitAssessmentResultsSchema), async (req, res, next) => {
  try {
    const body = req.body as { results: { learner_id: string }[] };
    const data = await service.submitAssessmentResults(req.params.id!, req.scopes!, req.principal!, body.results);
    await audit(req, { action: 'assessment_results.update', resource: 'assessment_target', resourceId: req.params.id!, newValues: data });
    res.json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});
assessmentsRouter.post('/assessment-targets/:id/review', requirePermission('assessment_results.review'), validate(idParam, 'params'), validate(reviewAssessmentTargetSchema), async (req, res, next) => {
  try {
    const row = await service.reviewAssessmentTarget(req.params.id!, req.principal!, req.scopes!, req.body);
    await audit(req, { action: 'assessment_target.review', resource: 'assessment_target', resourceId: req.params.id!, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

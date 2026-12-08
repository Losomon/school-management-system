import { Router } from 'express';
import { financialReportQuery } from '@hsms/shared';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './finance-reports.service';

export const financeReportsRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

function csvForRows(rows: unknown[]) {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0] as Record<string, unknown>);
  const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  return [
    headers.join(','),
    ...(rows as Record<string, unknown>[]).map((row) => headers.map((header) => escape(row[header])).join(',')),
  ].join('\n');
}

financeReportsRouter.get('/summary', requirePermission('finance_reports.view'), validate(financialReportQuery, 'query'), async (req, res, next) => {
  try {
    const data = await service.summary(req.scopes!, req.query as unknown as { from?: string; to?: string; term_id?: string });
    res.json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});
financeReportsRouter.get('/collections', requirePermission('finance_reports.view'), validate(financialReportQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as { from?: string; to?: string; term_id?: string; format?: 'json' | 'csv' };
    const data = await service.collections(req.scopes!, q);
    if (q.format === 'csv') {
      res.type('text/csv').send(csvForRows(data));
      return;
    }
    res.json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});
financeReportsRouter.get('/defaulters', requirePermission('finance_reports.view'), validate(financialReportQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as { from?: string; to?: string; term_id?: string; format?: 'json' | 'csv' };
    const data = await service.defaulters(req.scopes!, q);
    if (q.format === 'csv') {
      res.type('text/csv').send(csvForRows(data));
      return;
    }
    res.json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});

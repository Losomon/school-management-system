import { Router } from 'express';
import { admissionsRouter } from '../admissions/admissions.routes';
import { assignmentsRouter } from '../assignments/assignments.routes';
import { calendarRouter } from '../calendar/calendar.routes';
import { curriculumRouter } from '../curriculum/curriculum.routes';
import { documentsRouter } from '../documents/documents.routes';
import { housesRouter } from '../houses/houses.routes';

export const phase3Router = Router();

phase3Router.use(admissionsRouter);
phase3Router.use(assignmentsRouter);
phase3Router.use(calendarRouter);
phase3Router.use(curriculumRouter);
phase3Router.use(documentsRouter);
phase3Router.use(housesRouter);

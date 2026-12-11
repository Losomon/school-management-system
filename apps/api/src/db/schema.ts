import { sql } from 'drizzle-orm';
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

const id = () => uuid('id').primaryKey().defaultRandom();
const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp('updated_at', { withTimezone: true }).notNull().defaultNow();

// ---------------- Identity & access (docs/DATABASE-DESIGN.md §3.1) ----------------
export const users = pgTable('users', {
  id: id(),
  email: text('email').unique(),
  phone: text('phone').unique(),
  fullName: text('full_name').notNull(),
  passwordHash: text('password_hash').notNull(),
  status: text('status', { enum: ['active', 'inactive', 'locked'] })
    .notNull()
    .default('active'),
  mustChangePassword: boolean('must_change_password').notNull().default(false),
  twofaEnabled: boolean('twofa_enabled').notNull().default(false),
  twofaSecretEnc: text('twofa_secret_enc'),
  failedAttempts: integer('failed_attempts').notNull().default(0),
  lockedUntil: timestamp('locked_until', { withTimezone: true }),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const roles = pgTable('roles', {
  id: id(),
  name: text('name').notNull().unique(),
  description: text('description'),
  isSystem: boolean('is_system').notNull().default(false),
});

export const permissions = pgTable('permissions', {
  id: id(),
  key: text('key').notNull().unique(),
  description: text('description'),
});

export const rolePermissions = pgTable(
  'role_permissions',
  {
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'restrict' }),
    permissionId: uuid('permission_id')
      .notNull()
      .references(() => permissions.id, { onDelete: 'restrict' }),
    scope: text('scope').notNull(),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.permissionId, t.scope] })],
);

export const userRoles = pgTable(
  'user_roles',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'restrict' }),
    departmentId: uuid('department_id'), // FK added when departments table exists
    validFrom: timestamp('valid_from', { withTimezone: true }).notNull().defaultNow(),
    validTo: timestamp('valid_to', { withTimezone: true }),
  },
  (t) => [uniqueIndex('user_roles_user_role_uq').on(t.userId, t.roleId)],
);

export const refreshTokens = pgTable(
  'refresh_tokens',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    tokenHash: text('token_hash').notNull().unique(),
    familyId: uuid('family_id').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    userAgent: text('user_agent'),
    ip: text('ip'),
    createdAt: createdAt(),
  },
  (t) => [index('refresh_tokens_family_idx').on(t.familyId)],
);

export const passwordResets = pgTable(
  'password_resets',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index('password_resets_user_idx').on(t.userId)],
);

/** Append-only. The app DB role must not have UPDATE/DELETE on this table (see docs/SECURITY.md §12). */
export const auditLogs = pgTable(
  'audit_logs',
  {
    id: id(),
    userId: uuid('user_id'),
    action: text('action').notNull(),
    resource: text('resource').notNull(),
    resourceId: text('resource_id'),
    oldValues: jsonb('old_values'),
    newValues: jsonb('new_values'),
    ip: text('ip'),
    userAgent: text('user_agent'),
    createdAt: createdAt(),
  },
  (t) => [
    index('audit_logs_user_idx').on(t.userId),
    index('audit_logs_created_idx').on(t.createdAt),
  ],
);

// ---------------- School & academic structure (§3.2, minimal starter) ----------------
export const schools = pgTable('schools', {
  id: id(),
  name: text('name').notNull(),
  logoUrl: text('logo_url'),
  motto: text('motto'),
  address: text('address'),
  phone: text('phone'),
  email: text('email'),
  website: text('website'),
  registrationNo: text('registration_no'),
  settings: jsonb('settings').notNull().default({}),
  createdAt: createdAt(),
});

export const academicYears = pgTable(
  'academic_years',
  {
    id: id(),
    schoolId: uuid('school_id')
      .notNull()
      .references(() => schools.id),
    name: text('name').notNull(),
    startDate: date('start_date').notNull(),
    endDate: date('end_date').notNull(),
    status: text('status', { enum: ['planned', 'active', 'closed', 'archived'] })
      .notNull()
      .default('planned'),
  },
  (t) => [uniqueIndex('academic_years_school_name_uq').on(t.schoolId, t.name)],
);

export const terms = pgTable('terms', {
  id: id(),
  academicYearId: uuid('academic_year_id')
    .notNull()
    .references(() => academicYears.id),
  name: text('name').notNull(),
  sequence: integer('sequence').notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  status: text('status', { enum: ['planned', 'active', 'closed'] })
    .notNull()
    .default('planned'),
});

export const gradeLevels = pgTable('grade_levels', {
  id: id(),
  schoolId: uuid('school_id')
    .notNull()
    .references(() => schools.id),
  name: text('name').notNull(), // PP1 ... Grade 12 (configurable)
  schoolLevel: text('school_level'), // Pre-Primary / Lower Primary / Upper Primary / Junior / Senior
  sequence: integer('sequence').notNull(),
  isLegacy: boolean('is_legacy').notNull().default(false),
});

export const streams = pgTable(
  'streams',
  {
    id: id(),
    schoolId: uuid('school_id')
      .notNull()
      .references(() => schools.id),
    name: text('name').notNull(),
    code: text('code'),
    isActive: boolean('is_active').notNull().default(true),
  },
  (t) => [uniqueIndex('streams_school_name_uq').on(t.schoolId, t.name)],
);

export const subjects = pgTable(
  'subjects',
  {
    id: id(),
    schoolId: uuid('school_id')
      .notNull()
      .references(() => schools.id),
    departmentId: uuid('department_id'),
    code: text('code').notNull(),
    name: text('name').notNull(),
    category: text('category'),
    isCompulsory: boolean('is_compulsory').notNull().default(false),
    isActive: boolean('is_active').notNull().default(true),
  },
  (t) => [
    uniqueIndex('subjects_school_code_uq').on(t.schoolId, t.code),
    index('subjects_name_idx').on(t.name),
  ],
);

export const classes = pgTable(
  'classes',
  {
    id: id(),
    academicYearId: uuid('academic_year_id')
      .notNull()
      .references(() => academicYears.id),
    gradeLevelId: uuid('grade_level_id')
      .notNull()
      .references(() => gradeLevels.id),
    streamId: uuid('stream_id').references(() => streams.id),
    name: text('name').notNull(),
    classTeacherId: uuid('class_teacher_id'),
    roomId: uuid('room_id'),
    capacity: integer('capacity').notNull().default(40),
  },
  (t) => [uniqueIndex('classes_year_grade_name_uq').on(t.academicYearId, t.gradeLevelId, t.name)],
);

export const departments = pgTable(
  'departments',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    name: text('name').notNull(),
    headStaffId: uuid('head_staff_id'),
  },
  (t) => [uniqueIndex('departments_school_name_uq').on(t.schoolId, t.name)],
);

export const staff = pgTable(
  'staff',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'restrict' }),
    employeeNo: text('employee_no').notNull(),
    tscNo: text('tsc_no'),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    gender: text('gender'),
    phone: text('phone'),
    email: text('email'),
    departmentId: uuid('department_id').references(() => departments.id),
    employmentType: text('employment_type', {
      enum: ['permanent', 'contract', 'temporary', 'intern'],
    }).notNull().default('permanent'),
    status: text('status', { enum: ['active', 'on_leave', 'suspended', 'terminated'] })
      .notNull()
      .default('active'),
    hiredOn: date('hired_on'),
    qualifications: jsonb('qualifications').notNull().default([]),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('staff_school_employee_uq').on(t.schoolId, t.employeeNo),
    index('staff_name_idx').on(t.lastName, t.firstName),
  ],
);

export const classSubjects = pgTable(
  'class_subjects',
  {
    id: id(),
    classId: uuid('class_id').notNull().references(() => classes.id, { onDelete: 'cascade' }),
    subjectId: uuid('subject_id').notNull().references(() => subjects.id, { onDelete: 'restrict' }),
    teacherId: uuid('teacher_id').references(() => staff.id, { onDelete: 'restrict' }),
  },
  (t) => [uniqueIndex('class_subjects_class_subject_uq').on(t.classId, t.subjectId)],
);

export const students = pgTable(
  'students',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'restrict' }),
    admissionNo: text('admission_no').notNull(),
    firstName: text('first_name').notNull(),
    middleName: text('middle_name'),
    lastName: text('last_name').notNull(),
    gender: text('gender', { enum: ['male', 'female', 'other'] }).notNull(),
    dateOfBirth: date('date_of_birth').notNull(),
    nationality: text('nationality'),
    photoUrl: text('photo_url'),
    status: text('status', {
      enum: ['active', 'transferred', 'suspended', 'graduated', 'withdrawn'],
    }).notNull().default('active'),
    admissionDate: date('admission_date').notNull(),
    previousSchool: text('previous_school'),
    houseId: uuid('house_id'),
    residence: text('residence', { enum: ['day', 'boarder'] }).notNull().default('day'),
    currentPathwayId: uuid('current_pathway_id'),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('students_school_admission_uq').on(t.schoolId, t.admissionNo),
    index('students_name_idx').on(t.lastName, t.firstName),
  ],
);

export const guardians = pgTable(
  'guardians',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'restrict' }),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    relationshipDefault: text('relationship_default'),
    phone: text('phone'),
    email: text('email'),
    address: text('address'),
    occupation: text('occupation'),
  },
);

export const studentGuardians = pgTable(
  'student_guardians',
  {
    studentId: uuid('student_id').notNull().references(() => students.id, { onDelete: 'cascade' }),
    guardianId: uuid('guardian_id').notNull().references(() => guardians.id, { onDelete: 'cascade' }),
    relationship: text('relationship').notNull(),
    isPrimary: boolean('is_primary').notNull().default(false),
    isEmergency: boolean('is_emergency').notNull().default(false),
    canViewFees: boolean('can_view_fees').notNull().default(true),
    canViewDiscipline: boolean('can_view_discipline').notNull().default(true),
    canViewMedical: boolean('can_view_medical').notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.studentId, t.guardianId] })],
);

export const enrolments = pgTable(
  'enrolments',
  {
    id: id(),
    studentId: uuid('student_id').notNull().references(() => students.id, { onDelete: 'restrict' }),
    classId: uuid('class_id').notNull().references(() => classes.id, { onDelete: 'restrict' }),
    academicYearId: uuid('academic_year_id').notNull().references(() => academicYears.id),
    status: text('status', { enum: ['active', 'completed', 'transferred', 'withdrawn'] })
      .notNull()
      .default('active'),
    startDate: date('start_date').notNull(),
    endDate: date('end_date'),
  },
  (t) => [
    uniqueIndex('enrolments_active_student_year_uq')
      .on(t.studentId, t.academicYearId)
      .where(sql`status = 'active'`),
  ],
);

export const attendanceSessions = pgTable(
  'attendance_sessions',
  {
    id: id(),
    classId: uuid('class_id').notNull().references(() => classes.id, { onDelete: 'restrict' }),
    date: date('date').notNull(),
    periodId: uuid('period_id'),
    takenBy: uuid('taken_by').references(() => users.id, { onDelete: 'restrict' }),
    submittedAt: timestamp('submitted_at', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('attendance_sessions_class_date_period_uq').on(t.classId, t.date, t.periodId),
  ],
);

export const attendanceRecords = pgTable(
  'attendance_records',
  {
    id: id(),
    sessionId: uuid('session_id').notNull().references(() => attendanceSessions.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id').notNull().references(() => students.id, { onDelete: 'restrict' }),
    status: text('status', { enum: ['present', 'absent', 'late', 'excused'] }).notNull(),
    note: text('note'),
  },
  (t) => [uniqueIndex('attendance_records_session_student_uq').on(t.sessionId, t.studentId)],
);

export const learningAreas = pgTable(
  'learning_areas',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    code: text('code').notNull(),
    name: text('name').notNull(),
    schoolLevel: text('school_level'),
    isCore: boolean('is_core').notNull().default(true),
    isActive: boolean('is_active').notNull().default(true),
  },
  (t) => [uniqueIndex('learning_areas_school_code_uq').on(t.schoolId, t.code)],
);

export const strands = pgTable(
  'strands',
  {
    id: id(),
    learningAreaId: uuid('learning_area_id').notNull().references(() => learningAreas.id, { onDelete: 'cascade' }),
    gradeLevelId: uuid('grade_level_id').references(() => gradeLevels.id),
    name: text('name').notNull(),
    sequence: integer('sequence').notNull().default(0),
  },
);

export const subStrands = pgTable(
  'sub_strands',
  {
    id: id(),
    strandId: uuid('strand_id').notNull().references(() => strands.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    sequence: integer('sequence').notNull().default(0),
  },
);

export const competencies = pgTable(
  'competencies',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    name: text('name').notNull(),
    description: text('description'),
    sequence: integer('sequence').notNull().default(0),
  },
  (t) => [uniqueIndex('competencies_school_name_uq').on(t.schoolId, t.name)],
);

export const rubrics = pgTable(
  'rubrics',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    learningAreaId: uuid('learning_area_id').references(() => learningAreas.id),
    name: text('name').notNull(),
    scaleId: uuid('scale_id'),
    derivationRule: text('derivation_rule', { enum: ['avg_round', 'lowest', 'highest'] })
      .notNull()
      .default('avg_round'),
  },
);

export const rubricCriteria = pgTable(
  'rubric_criteria',
  {
    id: id(),
    rubricId: uuid('rubric_id').notNull().references(() => rubrics.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    sequence: integer('sequence').notNull().default(0),
  },
);

export const assessmentTargets = pgTable(
  'assessment_targets',
  {
    id: id(),
    termId: uuid('term_id').notNull().references(() => terms.id),
    classId: uuid('class_id').notNull().references(() => classes.id),
    learningAreaId: uuid('learning_area_id').notNull().references(() => learningAreas.id),
    strandId: uuid('strand_id').references(() => strands.id),
    subStrandId: uuid('sub_strand_id').references(() => subStrands.id),
    name: text('name').notNull(),
    mode: text('mode', { enum: ['marks', 'level', 'rubric'] }).notNull().default('level'),
    maxMarks: integer('max_marks'),
    teacherId: uuid('teacher_id').references(() => staff.id),
    status: text('status', { enum: ['draft', 'submitted', 'returned', 'approved', 'locked'] })
      .notNull()
      .default('draft'),
  },
);

export const assessmentResults = pgTable(
  'assessment_results',
  {
    id: id(),
    targetId: uuid('target_id').notNull().references(() => assessmentTargets.id, { onDelete: 'cascade' }),
    learnerId: uuid('learner_id').notNull().references(() => students.id, { onDelete: 'restrict' }),
    score: integer('score'),
    level: text('level'),
    status: text('status', { enum: ['entered', 'absent', 'exempt'] }).notNull().default('entered'),
    remark: text('remark'),
    enteredBy: uuid('entered_by').references(() => users.id),
  },
  (t) => [uniqueIndex('assessment_results_target_learner_uq').on(t.targetId, t.learnerId)],
);

export const rubricResults = pgTable(
  'rubric_results',
  {
    id: id(),
    resultId: uuid('result_id').notNull().references(() => assessmentResults.id, { onDelete: 'cascade' }),
    criterionId: uuid('criterion_id').notNull().references(() => rubricCriteria.id),
    level: text('level').notNull(),
  },
);

export const assessmentReviews = pgTable(
  'assessment_reviews',
  {
    id: id(),
    targetId: uuid('target_id').notNull().references(() => assessmentTargets.id, { onDelete: 'cascade' }),
    reviewerId: uuid('reviewer_id').references(() => users.id),
    decision: text('decision', { enum: ['approved', 'returned'] }).notNull(),
    comment: text('comment'),
    decidedAt: timestamp('decided_at', { withTimezone: true }).defaultNow().notNull(),
  },
);

export const reportTemplates = pgTable(
  'report_templates',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    schoolLevelId: uuid('school_level_id'),
    name: text('name').notNull(),
    layout: jsonb('layout').notNull().default({}),
    isActive: boolean('is_active').notNull().default(true),
  },
);

export const reportForms = pgTable(
  'report_forms',
  {
    id: id(),
    learnerId: uuid('learner_id').notNull().references(() => students.id, { onDelete: 'restrict' }),
    termId: uuid('term_id').notNull().references(() => terms.id),
    classId: uuid('class_id').notNull().references(() => classes.id),
    templateId: uuid('template_id').references(() => reportTemplates.id),
    classTeacherRemark: text('class_teacher_remark'),
    principalRemark: text('principal_remark'),
    status: text('status', { enum: ['draft', 'approved', 'published'] }).notNull().default('draft'),
    pdfKey: text('pdf_key'),
    generatedAt: timestamp('generated_at', { withTimezone: true }).defaultNow(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
  },
  (t) => [uniqueIndex('report_forms_learner_term_class_uq').on(t.learnerId, t.termId, t.classId)],
);

export const learnerFeedback = pgTable(
  'learner_feedback',
  {
    id: id(),
    learnerId: uuid('learner_id').notNull().references(() => students.id, { onDelete: 'restrict' }),
    termId: uuid('term_id').notNull().references(() => terms.id),
    learningAreaId: uuid('learning_area_id').references(() => learningAreas.id),
    strengths: text('strengths'),
    areasForImprovement: text('areas_for_improvement'),
    nextSteps: text('next_steps'),
    teacherId: uuid('teacher_id').references(() => staff.id),
  },
);

export const feeCategories = pgTable(
  'fee_categories',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    name: text('name').notNull(),
    code: text('code'),
    isActive: boolean('is_active').notNull().default(true),
  },
  (t) => [uniqueIndex('fee_categories_school_name_uq').on(t.schoolId, t.name)],
);

export const feeStructures = pgTable(
  'fee_structures',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    academicYearId: uuid('academic_year_id').notNull().references(() => academicYears.id),
    termId: uuid('term_id').references(() => terms.id),
    gradeLevelId: uuid('grade_level_id').references(() => gradeLevels.id),
    residence: text('residence', { enum: ['day', 'boarder', 'all'] }).notNull().default('all'),
    name: text('name').notNull(),
    isActive: boolean('is_active').notNull().default(true),
  },
);

export const feeStructureItems = pgTable(
  'fee_structure_items',
  {
    id: id(),
    structureId: uuid('structure_id').notNull().references(() => feeStructures.id, { onDelete: 'cascade' }),
    categoryId: uuid('category_id').notNull().references(() => feeCategories.id, { onDelete: 'restrict' }),
    amountCents: integer('amount_cents').notNull(),
  },
  (t) => [uniqueIndex('fee_structure_items_uq').on(t.structureId, t.categoryId)],
);

export const feeAccounts = pgTable(
  'fee_accounts',
  {
    id: id(),
    studentId: uuid('student_id').notNull().unique().references(() => students.id, { onDelete: 'restrict' }),
    balanceCents: integer('balance_cents').notNull().default(0),
    creditCents: integer('credit_cents').notNull().default(0),
  },
);

export const invoices = pgTable(
  'invoices',
  {
    id: id(),
    invoiceNo: text('invoice_no').notNull().unique(),
    feeAccountId: uuid('fee_account_id').notNull().references(() => feeAccounts.id, { onDelete: 'restrict' }),
    termId: uuid('term_id').references(() => terms.id),
    totalCents: integer('total_cents').notNull(),
    status: text('status', { enum: ['open', 'part_paid', 'paid', 'void'] }).notNull().default('open'),
    issuedOn: date('issued_on').notNull(),
    dueOn: date('due_on'),
  },
);

export const invoiceItems = pgTable(
  'invoice_items',
  {
    id: id(),
    invoiceId: uuid('invoice_id').notNull().references(() => invoices.id, { onDelete: 'cascade' }),
    categoryId: uuid('category_id').notNull().references(() => feeCategories.id, { onDelete: 'restrict' }),
    description: text('description'),
    amountCents: integer('amount_cents').notNull(),
  },
);

export const payments = pgTable(
  'payments',
  {
    id: id(),
    receiptNo: text('receipt_no').notNull().unique(),
    feeAccountId: uuid('fee_account_id').notNull().references(() => feeAccounts.id, { onDelete: 'restrict' }),
    amountCents: integer('amount_cents').notNull(),
    method: text('method', { enum: ['mpesa', 'bank', 'cash', 'card', 'other'] }).notNull(),
    reference: text('reference'),
    receivedOn: date('received_on').notNull(),
    recordedBy: uuid('recorded_by').references(() => users.id),
    status: text('status', { enum: ['posted', 'reversed'] }).notNull().default('posted'),
    reversalOf: uuid('reversal_of'),
    reversalReason: text('reversal_reason'),
    idempotencyKey: text('idempotency_key').unique(),
  },
  (t) => [uniqueIndex('payments_method_reference_uq').on(t.method, t.reference)],
);

export const paymentAllocations = pgTable(
  'payment_allocations',
  {
    id: id(),
    paymentId: uuid('payment_id').notNull().references(() => payments.id, { onDelete: 'restrict' }),
    invoiceId: uuid('invoice_id').notNull().references(() => invoices.id, { onDelete: 'restrict' }),
    amountCents: integer('amount_cents').notNull(),
  },
);

export const unallocatedPayments = pgTable(
  'unallocated_payments',
  {
    id: id(),
    source: text('source').notNull().default('mpesa'),
    rawPayload: jsonb('raw_payload').notNull(),
    reference: text('reference').notNull().unique(),
    amountCents: integer('amount_cents').notNull(),
    status: text('status', { enum: ['pending', 'allocated', 'ignored'] }).notNull().default('pending'),
  },
);

export const expenseCategories = pgTable(
  'expense_categories',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    name: text('name').notNull(),
    code: text('code'),
    isActive: boolean('is_active').notNull().default(true),
  },
  (t) => [uniqueIndex('expense_categories_school_name_uq').on(t.schoolId, t.name)],
);

export const expenses = pgTable(
  'expenses',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    categoryId: uuid('category_id').notNull().references(() => expenseCategories.id),
    termId: uuid('term_id').references(() => terms.id),
    vendor: text('vendor'),
    description: text('description').notNull(),
    amountCents: integer('amount_cents').notNull(),
    expenseDate: date('expense_date').notNull(),
    attachmentUrl: text('attachment_url'),
    requestedBy: uuid('requested_by').references(() => users.id),
    approvedBy: uuid('approved_by').references(() => users.id),
    status: text('status', { enum: ['draft', 'pending', 'approved', 'rejected', 'paid'] })
      .notNull()
      .default('pending'),
    rejectedReason: text('rejected_reason'),
  },
  (t) => [index('expenses_date_idx').on(t.expenseDate)],
);

export const notifications = pgTable(
  'notifications',
  {
    id: id(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    title: text('title').notNull(),
    message: text('message').notNull(),
    linkUrl: text('link_url'),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index('notifications_user_created_idx').on(t.userId, t.createdAt)],
);

export const books = pgTable(
  'books',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    isbn: text('isbn'),
    title: text('title').notNull(),
    author: text('author'),
    category: text('category'),
    publisher: text('publisher'),
    publicationYear: integer('publication_year'),
    totalCopies: integer('total_copies').notNull().default(1),
    availableCopies: integer('available_copies').notNull().default(1),
  },
  (t) => [index('books_title_idx').on(t.title)],
);

export const libraryLoans = pgTable(
  'library_loans',
  {
    id: id(),
    bookId: uuid('book_id').notNull().references(() => books.id, { onDelete: 'restrict' }),
    studentId: uuid('student_id').references(() => students.id, { onDelete: 'restrict' }),
    staffId: uuid('staff_id').references(() => staff.id, { onDelete: 'restrict' }),
    loanedAt: timestamp('loaned_at', { withTimezone: true }).defaultNow().notNull(),
    dueAt: date('due_at').notNull(),
    returnedAt: timestamp('returned_at', { withTimezone: true }),
    status: text('status', { enum: ['loaned', 'returned', 'overdue', 'lost'] }).notNull().default('loaned'),
  },
);

export const libraryFines = pgTable(
  'library_fines',
  {
    id: id(),
    loanId: uuid('loan_id').notNull().references(() => libraryLoans.id, { onDelete: 'cascade' }),
    amountCents: integer('amount_cents').notNull(),
    reason: text('reason').notNull(),
    status: text('status', { enum: ['unpaid', 'paid', 'waived'] }).notNull().default('unpaid'),
  },
);

export const inventoryItems = pgTable(
  'inventory_items',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    sku: text('sku').notNull(),
    name: text('name').notNull(),
    category: text('category'),
    location: text('location'),
    unit: text('unit').notNull().default('piece'),
    quantity: integer('quantity').notNull().default(0),
    reorderLevel: integer('reorder_level').notNull().default(0),
  },
  (t) => [uniqueIndex('inventory_items_school_sku_uq').on(t.schoolId, t.sku)],
);

export const inventoryMovements = pgTable(
  'inventory_movements',
  {
    id: id(),
    itemId: uuid('item_id').notNull().references(() => inventoryItems.id, { onDelete: 'restrict' }),
    type: text('type', { enum: ['receipt', 'issue', 'adjustment', 'transfer', 'loss'] }).notNull(),
    quantityDelta: integer('quantity_delta').notNull(),
    reason: text('reason'),
    reference: text('reference'),
    recordedBy: uuid('recorded_by').references(() => users.id),
    createdAt: createdAt(),
  },
);

export const dormitories = pgTable(
  'dormitories',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    name: text('name').notNull(),
    gender: text('gender'),
    isActive: boolean('is_active').notNull().default(true),
  },
  (t) => [uniqueIndex('dormitories_school_name_uq').on(t.schoolId, t.name)],
);

export const boardingRooms = pgTable(
  'boarding_rooms',
  {
    id: id(),
    dormitoryId: uuid('dormitory_id').notNull().references(() => dormitories.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    capacity: integer('capacity').notNull().default(0),
  },
);

export const boardingBeds = pgTable(
  'boarding_beds',
  {
    id: id(),
    roomId: uuid('room_id').notNull().references(() => boardingRooms.id, { onDelete: 'cascade' }),
    label: text('label').notNull(),
    status: text('status', { enum: ['available', 'occupied', 'maintenance'] }).notNull().default('available'),
  },
  (t) => [uniqueIndex('boarding_beds_room_label_uq').on(t.roomId, t.label)],
);

export const boardingAssignments = pgTable(
  'boarding_assignments',
  {
    id: id(),
    studentId: uuid('student_id').notNull().references(() => students.id, { onDelete: 'restrict' }),
    bedId: uuid('bed_id').notNull().references(() => boardingBeds.id, { onDelete: 'restrict' }),
    termId: uuid('term_id').references(() => terms.id),
    startDate: date('start_date').notNull(),
    endDate: date('end_date'),
    status: text('status', { enum: ['active', 'completed'] }).notNull().default('active'),
  },
);

export const boardingAttendance = pgTable(
  'boarding_attendance',
  {
    id: id(),
    studentId: uuid('student_id').notNull().references(() => students.id, { onDelete: 'restrict' }),
    date: date('date').notNull(),
    status: text('status', { enum: ['present', 'absent', 'late', 'excused'] }).notNull(),
    note: text('note'),
  },
  (t) => [uniqueIndex('boarding_attendance_student_date_uq').on(t.studentId, t.date)],
);

export const vehicles = pgTable(
  'vehicles',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    registrationNo: text('registration_no').notNull(),
    make: text('make'),
    model: text('model'),
    capacity: integer('capacity').notNull().default(0),
    status: text('status', { enum: ['active', 'maintenance', 'inactive'] }).notNull().default('active'),
  },
  (t) => [uniqueIndex('vehicles_school_registration_uq').on(t.schoolId, t.registrationNo)],
);

export const drivers = pgTable(
  'drivers',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    staffId: uuid('staff_id').references(() => staff.id),
    fullName: text('full_name').notNull(),
    phone: text('phone'),
    licenseNo: text('license_no'),
    status: text('status', { enum: ['active', 'inactive'] }).notNull().default('active'),
  },
);

export const transportRoutes = pgTable(
  'transport_routes',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    name: text('name').notNull(),
    vehicleId: uuid('vehicle_id').references(() => vehicles.id),
    driverId: uuid('driver_id').references(() => drivers.id),
    isActive: boolean('is_active').notNull().default(true),
  },
);

export const routeStops = pgTable(
  'route_stops',
  {
    id: id(),
    routeId: uuid('route_id').notNull().references(() => transportRoutes.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    sequence: integer('sequence').notNull().default(0),
    fareCents: integer('fare_cents').notNull().default(0),
  },
);

export const transportAssignments = pgTable(
  'transport_assignments',
  {
    id: id(),
    studentId: uuid('student_id').references(() => students.id, { onDelete: 'restrict' }),
    staffId: uuid('staff_id').references(() => staff.id, { onDelete: 'restrict' }),
    routeId: uuid('route_id').notNull().references(() => transportRoutes.id, { onDelete: 'restrict' }),
    stopId: uuid('stop_id').references(() => routeStops.id, { onDelete: 'restrict' }),
    vehicleId: uuid('vehicle_id').references(() => vehicles.id),
    termId: uuid('term_id').references(() => terms.id),
    status: text('status', { enum: ['active', 'completed'] }).notNull().default('active'),
  },
);

export const studentMedicalProfiles = pgTable(
  'student_medical_profiles',
  {
    id: id(),
    studentId: uuid('student_id').notNull().unique().references(() => students.id, { onDelete: 'restrict' }),
    bloodGroup: text('blood_group'),
    allergies: text('allergies'),
    chronicConditions: text('chronic_conditions'),
    emergencyContactName: text('emergency_contact_name'),
    emergencyContactPhone: text('emergency_contact_phone'),
    insuranceDetails: text('insurance_details'),
    updatedAt: updatedAt(),
  },
);

export const medicalEvents = pgTable(
  'medical_events',
  {
    id: id(),
    studentId: uuid('student_id').notNull().references(() => students.id, { onDelete: 'restrict' }),
    eventType: text('event_type').notNull(),
    occurredAt: timestamp('occurred_at', { withTimezone: true }).defaultNow().notNull(),
    summary: text('summary').notNull(),
    treatment: text('treatment'),
    followUpAt: timestamp('follow_up_at', { withTimezone: true }),
    recordedBy: uuid('recorded_by').references(() => users.id),
  },
  (t) => [index('medical_events_student_idx').on(t.studentId, t.occurredAt)],
);

export const disciplineCategories = pgTable(
  'discipline_categories',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    name: text('name').notNull(),
    severity: text('severity', { enum: ['minor', 'major', 'critical'] }).notNull().default('minor'),
  },
  (t) => [uniqueIndex('discipline_categories_school_name_uq').on(t.schoolId, t.name)],
);

export const disciplineIncidents = pgTable(
  'discipline_incidents',
  {
    id: id(),
    studentId: uuid('student_id').notNull().references(() => students.id, { onDelete: 'restrict' }),
    categoryId: uuid('category_id').references(() => disciplineCategories.id),
    reportedBy: uuid('reported_by').references(() => users.id),
    title: text('title').notNull(),
    description: text('description').notNull(),
    occurredAt: timestamp('occurred_at', { withTimezone: true }).defaultNow().notNull(),
    status: text('status', { enum: ['open', 'investigating', 'resolved', 'closed'] }).notNull().default('open'),
    resolution: text('resolution'),
  },
);

export const disciplineActions = pgTable(
  'discipline_actions',
  {
    id: id(),
    incidentId: uuid('incident_id').notNull().references(() => disciplineIncidents.id, { onDelete: 'cascade' }),
    actionType: text('action_type').notNull(),
    details: text('details'),
    issuedBy: uuid('issued_by').references(() => users.id),
    issuedAt: timestamp('issued_at', { withTimezone: true }).defaultNow().notNull(),
  },
);

export const timetablePeriods = pgTable(
  'timetable_periods',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    name: text('name').notNull(),
    startTime: text('start_time').notNull(),
    endTime: text('end_time').notNull(),
    isBreak: boolean('is_break').notNull().default(false),
    sequence: integer('sequence').notNull().default(0),
  },
);

export const timetableRooms = pgTable(
  'timetable_rooms',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    name: text('name').notNull(),
    type: text('type'),
    capacity: integer('capacity').notNull().default(0),
  },
);

export const timetableEntries = pgTable(
  'timetable_entries',
  {
    id: id(),
    termId: uuid('term_id').notNull().references(() => terms.id),
    classId: uuid('class_id').notNull().references(() => classes.id),
    subjectId: uuid('subject_id').references(() => subjects.id),
    teacherId: uuid('teacher_id').references(() => staff.id),
    roomId: uuid('room_id').references(() => timetableRooms.id),
    dayOfWeek: integer('day_of_week').notNull(),
    periodId: uuid('period_id').notNull().references(() => timetablePeriods.id),
  },
  (t) => [
    uniqueIndex('timetable_class_day_period_uq').on(t.termId, t.classId, t.dayOfWeek, t.periodId),
  ],
);

export const announcements = pgTable(
  'announcements',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    title: text('title').notNull(),
    body: text('body').notNull(),
    audience: text('audience', { enum: ['all', 'staff', 'parents', 'students'] }).notNull().default('all'),
    status: text('status', { enum: ['draft', 'published', 'archived'] }).notNull().default('draft'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdBy: uuid('created_by').references(() => users.id),
    createdAt: createdAt(),
  },
);

export const messageThreads = pgTable(
  'message_threads',
  {
    id: id(),
    subject: text('subject').notNull(),
    createdBy: uuid('created_by').notNull().references(() => users.id),
    studentId: uuid('student_id').references(() => students.id),
    status: text('status', { enum: ['open', 'closed'] }).notNull().default('open'),
    createdAt: createdAt(),
  },
);

export const messages = pgTable(
  'messages',
  {
    id: id(),
    threadId: uuid('thread_id').notNull().references(() => messageThreads.id, { onDelete: 'cascade' }),
    senderId: uuid('sender_id').notNull().references(() => users.id),
    body: text('body').notNull(),
    createdAt: createdAt(),
  },
);

export const notificationDeliveries = pgTable(
  'notification_deliveries',
  {
    id: id(),
    channel: text('channel', { enum: ['email', 'sms'] }).notNull(),
    recipient: text('recipient').notNull(),
    subject: text('subject'),
    body: text('body').notNull(),
    status: text('status', { enum: ['queued', 'sent', 'failed'] }).notNull().default('queued'),
    providerReference: text('provider_reference'),
    errorMessage: text('error_message'),
    createdAt: createdAt(),
  },
);

export const applications = pgTable(
  'applications',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    referenceNo: text('reference_no').notNull().unique(),
    intakeId: uuid('intake_id'),
    status: text('status', { enum: ['submitted', 'under_review', 'interview', 'offered', 'accepted', 'enrolled', 'waitlisted', 'declined', 'withdrawn'] }).notNull().default('submitted'),
    learnerFirstName: text('learner_first_name').notNull(),
    learnerLastName: text('learner_last_name').notNull(),
    dateOfBirth: date('dob'),
    gender: text('gender'),
    previousSchool: text('previous_school'),
    applicantEmail: text('applicant_email'),
    applicantPhone: text('applicant_phone'),
    consentDataAt: timestamp('consent_data_at', { withTimezone: true }),
    consentPhoto: boolean('consent_photo').notNull().default(false),
    convertedStudentId: uuid('converted_student_id').references(() => students.id),
    submittedAt: timestamp('submitted_at', { withTimezone: true }).defaultNow().notNull(),
  },
);

export const assignments = pgTable(
  'assignments',
  {
    id: id(),
    classId: uuid('class_id').notNull().references(() => classes.id),
    subjectId: uuid('subject_id').references(() => subjects.id),
    title: text('title').notNull(),
    description: text('description'),
    dueAt: timestamp('due_at', { withTimezone: true }),
    maxMarks: integer('max_marks'),
    createdBy: uuid('created_by').references(() => users.id),
  },
);

export const assignmentSubmissions = pgTable(
  'assignment_submissions',
  {
    id: id(),
    assignmentId: uuid('assignment_id').notNull().references(() => assignments.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id').notNull().references(() => students.id, { onDelete: 'cascade' }),
    fileUrl: text('file_url'),
    submittedAt: timestamp('submitted_at', { withTimezone: true }).defaultNow().notNull(),
    score: integer('score'),
    feedback: text('feedback'),
  },
  (t) => [uniqueIndex('assignment_submissions_assignment_student_uq').on(t.assignmentId, t.studentId)],
);

export const calendarEvents = pgTable(
  'calendar_events',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    title: text('title').notNull(),
    description: text('description'),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }),
    audience: text('audience', { enum: ['all', 'staff', 'parents', 'students'] }).notNull().default('all'),
  },
);

export const documents = pgTable(
  'documents',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    ownerType: text('owner_type').notNull(),
    ownerId: uuid('owner_id').notNull(),
    name: text('name').notNull(),
    url: text('url').notNull(),
    mimeType: text('mime_type'),
    sizeBytes: integer('size_bytes'),
  },
);

export const houses = pgTable(
  'houses',
  {
    id: id(),
    schoolId: uuid('school_id').notNull().references(() => schools.id),
    name: text('name').notNull(),
    colour: text('colour'),
  },
  (t) => [uniqueIndex('houses_school_name_uq').on(t.schoolId, t.name)],
);

export const learningOutcomes = pgTable(
  'learning_outcomes',
  {
    id: id(),
    subStrandId: uuid('sub_strand_id').notNull().references(() => subStrands.id, { onDelete: 'cascade' }),
    code: text('code').notNull(),
    description: text('description').notNull(),
  },
);

// TODO (Sprint S1+): pathways, departments, learning_areas, strands, enrolments ...
// See docs/DATABASE-DESIGN.md and docs/CBC-SPECIFICATION.md §8 for the full table list.

// Public website contact / enquiry messages (read-only public insert endpoint).
export const contactMessages = pgTable(
  'contact_messages',
  {
    id: id(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    subject: text('subject').notNull(),
    message: text('message').notNull(),
    consent: boolean('consent').notNull(),
    status: text('status', { enum: ['new', 'replied', 'archived'] }).notNull().default('new'),
    createdAt: createdAt(),
  },
  (t) => [index('contact_messages_created_idx').on(t.createdAt)],
);

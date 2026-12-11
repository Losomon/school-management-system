import { z } from 'zod';
import { checkPassword } from './password';
import { SCOPES } from './scopes';

export const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(254), // email or phone
  password: z.string().min(1).max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const idParam = z.object({ id: z.string().uuid() });

export const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(25),
  q: z.string().trim().max(100).optional(),
  sort: z.string().max(50).optional(),
});
export type ListQuery = z.infer<typeof listQuery>;

// ---------- passwords ----------
export const passwordSchema = z
  .string()
  .max(128)
  .superRefine((v, ctx) => {
    const msg = checkPassword(v);
    if (msg) ctx.addIssue({ code: 'custom', message: msg });
  });

export const changePasswordSchema = z.object({
  current_password: z.string().min(1).max(200),
  new_password: passwordSchema,
});
export const forgotPasswordSchema = z.object({ identifier: z.string().trim().min(3).max(254) });
export const resetPasswordSchema = z.object({
  token: z.string().min(20).max(200),
  new_password: passwordSchema,
});

// ---------- users & roles ----------
const email = z.string().trim().toLowerCase().email().max(254);
const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{9,15}$/, 'Use digits only, e.g. +254712345678');

export const createUserSchema = z
  .object({
    full_name: z.string().trim().min(2).max(120),
    email: email.optional(),
    phone: phone.optional(),
    roles: z.array(z.string().min(2).max(50)).min(1).max(10),
  })
  .refine((v) => v.email || v.phone, {
    message: 'Provide an email or a phone number',
    path: ['email'],
  });
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z
  .object({
    full_name: z.string().trim().min(2).max(120).optional(),
    email: email.nullable().optional(),
    phone: phone.nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const setUserRolesSchema = z.object({
  roles: z.array(z.string().min(2).max(50)).min(1).max(10),
});

export const setRolePermissionsSchema = z.object({
  grants: z
    .array(z.object({ permission: z.string().min(3).max(80), scope: z.enum(SCOPES) }))
    .max(1500),
});
export const createRoleSchema = z.object({
  name: z.string().regex(/^[A-Z][A-Z0-9_]{2,40}$/, 'Use UPPER_SNAKE_CASE, e.g. EXAM_COORDINATOR'),
  description: z.string().trim().max(200).optional(),
});

export const auditQuery = listQuery.extend({
  user_id: z.string().uuid().optional(),
  action: z.string().trim().max(80).optional(),
  resource: z.string().trim().max(80).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

// ---------- academic setup ----------
const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), 'Invalid date');

export const academicYearListQuery = listQuery.extend({
  status: z.enum(['planned', 'active', 'closed', 'archived']).optional(),
});
export type AcademicYearListQuery = z.infer<typeof academicYearListQuery>;

export const createAcademicYearSchema = z
  .object({
    name: z.string().trim().min(1).max(50),
    start_date: isoDate,
    end_date: isoDate,
  })
  .refine((v) => v.start_date <= v.end_date, {
    message: 'start_date must be on or before end_date',
    path: ['end_date'],
  });
export type CreateAcademicYearInput = z.infer<typeof createAcademicYearSchema>;

export const updateAcademicYearSchema = z
  .object({
    name: z.string().trim().min(1).max(50).optional(),
    start_date: isoDate.optional(),
    end_date: isoDate.optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export type UpdateAcademicYearInput = z.infer<typeof updateAcademicYearSchema>;

export const termListQuery = listQuery.extend({
  academic_year_id: z.string().uuid().optional(),
  status: z.enum(['planned', 'active', 'closed']).optional(),
});
export type TermListQuery = z.infer<typeof termListQuery>;

export const createTermSchema = z
  .object({
    academic_year_id: z.string().uuid(),
    name: z.string().trim().min(1).max(50),
    sequence: z.number().int().min(1).max(20),
    start_date: isoDate,
    end_date: isoDate,
  })
  .refine((v) => v.start_date <= v.end_date, {
    message: 'start_date must be on or before end_date',
    path: ['end_date'],
  });
export type CreateTermInput = z.infer<typeof createTermSchema>;

export const updateTermSchema = z
  .object({
    academic_year_id: z.string().uuid().optional(),
    name: z.string().trim().min(1).max(50).optional(),
    sequence: z.number().int().min(1).max(20).optional(),
    start_date: isoDate.optional(),
    end_date: isoDate.optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export type UpdateTermInput = z.infer<typeof updateTermSchema>;

export const gradeLevelListQuery = listQuery;
export const createGradeLevelSchema = z.object({
  name: z.string().trim().min(1).max(50),
  school_level: z.string().trim().max(50).optional(),
  sequence: z.number().int().min(0).max(100),
  is_legacy: z.boolean().optional(),
});
export type CreateGradeLevelInput = z.infer<typeof createGradeLevelSchema>;
export const updateGradeLevelSchema = z
  .object({
    name: z.string().trim().min(1).max(50).optional(),
    school_level: z.string().trim().max(50).nullable().optional(),
    sequence: z.number().int().min(0).max(100).optional(),
    is_legacy: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export type UpdateGradeLevelInput = z.infer<typeof updateGradeLevelSchema>;

export const streamListQuery = listQuery.extend({
  is_active: z.coerce.boolean().optional(),
});
export const createStreamSchema = z.object({
  name: z.string().trim().min(1).max(50),
  code: z.string().trim().min(1).max(20).optional(),
  is_active: z.boolean().optional(),
});
export type CreateStreamInput = z.infer<typeof createStreamSchema>;
export const updateStreamSchema = z
  .object({
    name: z.string().trim().min(1).max(50).optional(),
    code: z.string().trim().min(1).max(20).nullable().optional(),
    is_active: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export type UpdateStreamInput = z.infer<typeof updateStreamSchema>;

export const subjectListQuery = listQuery.extend({
  is_active: z.coerce.boolean().optional(),
});
export const createSubjectSchema = z.object({
  code: z.string().trim().min(1).max(30),
  name: z.string().trim().min(1).max(100),
  category: z.string().trim().max(50).optional(),
  department_id: z.string().uuid().optional(),
  is_compulsory: z.boolean().optional(),
  is_active: z.boolean().optional(),
});
export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export const updateSubjectSchema = z
  .object({
    code: z.string().trim().min(1).max(30).optional(),
    name: z.string().trim().min(1).max(100).optional(),
    category: z.string().trim().max(50).nullable().optional(),
    department_id: z.string().uuid().nullable().optional(),
    is_compulsory: z.boolean().optional(),
    is_active: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;

export const classListQuery = listQuery.extend({
  academic_year_id: z.string().uuid().optional(),
  grade_level_id: z.string().uuid().optional(),
  stream_id: z.string().uuid().optional(),
});
export type ClassListQuery = z.infer<typeof classListQuery>;
export const createClassSchema = z.object({
  academic_year_id: z.string().uuid(),
  grade_level_id: z.string().uuid(),
  stream_id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(50),
  class_teacher_id: z.string().uuid().optional(),
  room_id: z.string().uuid().optional(),
  capacity: z.number().int().min(1).max(500).optional(),
});
export type CreateClassInput = z.infer<typeof createClassSchema>;
export const updateClassSchema = z
  .object({
    academic_year_id: z.string().uuid().optional(),
    grade_level_id: z.string().uuid().optional(),
    stream_id: z.string().uuid().nullable().optional(),
    name: z.string().trim().min(1).max(50).optional(),
    class_teacher_id: z.string().uuid().nullable().optional(),
    room_id: z.string().uuid().nullable().optional(),
    capacity: z.number().int().min(1).max(500).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export type UpdateClassInput = z.infer<typeof updateClassSchema>;

// ---------- staff and departments ----------
export const staffListQuery = listQuery.extend({
  status: z.enum(['active', 'on_leave', 'suspended', 'terminated']).optional(),
  department_id: z.string().uuid().optional(),
});
export type StaffListQuery = z.infer<typeof staffListQuery>;

export const createDepartmentSchema = z.object({
  name: z.string().trim().min(2).max(100),
  head_staff_id: z.string().uuid().optional(),
});
export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;

export const updateDepartmentSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    head_staff_id: z.string().uuid().nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>;

export const createStaffSchema = z.object({
  user_id: z.string().uuid().optional(),
  employee_no: z.string().trim().min(1).max(30),
  tsc_no: z.string().trim().min(1).max(30).optional(),
  first_name: z.string().trim().min(1).max(80),
  last_name: z.string().trim().min(1).max(80),
  gender: z.string().trim().max(20).optional(),
  phone: phone.optional(),
  email: email.optional(),
  department_id: z.string().uuid().optional(),
  employment_type: z.enum(['permanent', 'contract', 'temporary', 'intern']).optional(),
  status: z.enum(['active', 'on_leave', 'suspended', 'terminated']).optional(),
  hired_on: isoDate.optional(),
  qualifications: z.array(z.unknown()).max(100).optional(),
});
export type CreateStaffInput = z.infer<typeof createStaffSchema>;

export const updateStaffSchema = z
  .object({
    user_id: z.string().uuid().nullable().optional(),
    employee_no: z.string().trim().min(1).max(30).optional(),
    tsc_no: z.string().trim().min(1).max(30).nullable().optional(),
    first_name: z.string().trim().min(1).max(80).optional(),
    last_name: z.string().trim().min(1).max(80).optional(),
    gender: z.string().trim().max(20).nullable().optional(),
    phone: phone.nullable().optional(),
    email: email.nullable().optional(),
    department_id: z.string().uuid().nullable().optional(),
    employment_type: z.enum(['permanent', 'contract', 'temporary', 'intern']).optional(),
    status: z.enum(['active', 'on_leave', 'suspended', 'terminated']).optional(),
    hired_on: isoDate.nullable().optional(),
    qualifications: z.array(z.unknown()).max(100).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;

export const classSubjectAssignmentSchema = z.object({
  subject_id: z.string().uuid(),
  teacher_id: z.string().uuid().nullable().optional(),
});
export type ClassSubjectAssignmentInput = z.infer<typeof classSubjectAssignmentSchema>;

export const setClassSubjectAssignmentsSchema = z.object({
  assignments: z.array(classSubjectAssignmentSchema).max(100),
});

// ---------- student management ----------
export const studentListQuery = listQuery.extend({
  status: z.enum(['active', 'transferred', 'suspended', 'graduated', 'withdrawn']).optional(),
  grade_level_id: z.string().uuid().optional(),
  class_id: z.string().uuid().optional(),
});
export type StudentQuery = z.infer<typeof studentListQuery>;

export const createStudentSchema = z
  .object({
    user_id: z.string().uuid().optional(),
    admission_no: z.string().trim().min(1).max(30),
    first_name: z.string().trim().min(1).max(80),
    middle_name: z.string().trim().max(80).optional(),
    last_name: z.string().trim().min(1).max(80),
    gender: z.enum(['male', 'female', 'other']),
    date_of_birth: isoDate,
    nationality: z.string().trim().max(80).optional(),
    photo_url: z.string().trim().url().optional(),
    status: z.enum(['active', 'transferred', 'suspended', 'graduated', 'withdrawn']).optional(),
    admission_date: isoDate,
    previous_school: z.string().trim().max(120).optional(),
    house_id: z.string().uuid().optional(),
    residence: z.enum(['day', 'boarder']).optional(),
    current_pathway_id: z.string().uuid().optional(),
  })
  .refine((v) => v.date_of_birth <= v.admission_date, {
    message: 'Date of birth must be on or before admission date',
    path: ['date_of_birth'],
  });
export type CreateStudentInput = z.infer<typeof createStudentSchema>;

export const updateStudentSchema = z
  .object({
    user_id: z.string().uuid().nullable().optional(),
    admission_no: z.string().trim().min(1).max(30).optional(),
    first_name: z.string().trim().min(1).max(80).optional(),
    middle_name: z.string().trim().max(80).nullable().optional(),
    last_name: z.string().trim().min(1).max(80).optional(),
    gender: z.enum(['male', 'female', 'other']).optional(),
    date_of_birth: isoDate.optional(),
    nationality: z.string().trim().max(80).nullable().optional(),
    photo_url: z.string().trim().url().nullable().optional(),
    status: z.enum(['active', 'transferred', 'suspended', 'graduated', 'withdrawn']).optional(),
    admission_date: isoDate.optional(),
    previous_school: z.string().trim().max(120).nullable().optional(),
    house_id: z.string().uuid().nullable().optional(),
    residence: z.enum(['day', 'boarder']).optional(),
    current_pathway_id: z.string().uuid().nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;

export const createGuardianSchema = z.object({
  user_id: z.string().uuid().optional(),
  first_name: z.string().trim().min(1).max(80),
  last_name: z.string().trim().min(1).max(80),
  relationship_default: z.string().trim().max(50).optional(),
  phone: phone.optional(),
  email: email.optional(),
  address: z.string().trim().max(200).optional(),
  occupation: z.string().trim().max(100).optional(),
});
export const guardianListQuery = listQuery;
export const updateGuardianSchema = z
  .object({
    user_id: z.string().uuid().nullable().optional(),
    first_name: z.string().trim().min(1).max(80).optional(),
    last_name: z.string().trim().min(1).max(80).optional(),
    relationship_default: z.string().trim().max(50).nullable().optional(),
    phone: phone.nullable().optional(),
    email: email.nullable().optional(),
    address: z.string().trim().max(200).nullable().optional(),
    occupation: z.string().trim().max(100).nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const linkStudentGuardianSchema = z.object({
  guardian_id: z.string().uuid(),
  relationship: z.string().trim().min(1).max(50),
  is_primary: z.boolean().optional(),
  is_emergency: z.boolean().optional(),
  can_view_fees: z.boolean().optional(),
  can_view_discipline: z.boolean().optional(),
  can_view_medical: z.boolean().optional(),
});

export const enrolStudentSchema = z
  .object({
    class_id: z.string().uuid(),
    academic_year_id: z.string().uuid(),
    start_date: isoDate,
  });

// ---------- attendance ----------
export const attendanceSessionListQuery = listQuery.extend({
  class_id: z.string().uuid().optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const createAttendanceSessionSchema = z.object({
  class_id: z.string().uuid(),
  date: isoDate,
  period_id: z.string().uuid().optional(),
});

export const attendanceRecordSchema = z.object({
  student_id: z.string().uuid(),
  status: z.enum(['present', 'absent', 'late', 'excused']),
  note: z.string().trim().max(500).nullable().optional(),
});

export const submitAttendanceSchema = z.object({
  records: z.array(attendanceRecordSchema).min(1).max(1000),
});

export const attendanceReportQuery = z.object({
  class_id: z.string().uuid().optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

// ---------- CBC curriculum and assessment ----------
export const createStrandSchema = z.object({
  learning_area_id: z.string().uuid(),
  grade_level_id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  sequence: z.number().int().min(0).max(1000).optional(),
});
export const updateStrandSchema = z.object({
  learning_area_id: z.string().uuid().optional(),
  grade_level_id: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(1).max(120).optional(),
  sequence: z.number().int().min(0).max(1000).optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const createCompetencySchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).optional(),
  sequence: z.number().int().min(0).max(1000).optional(),
});
export const updateCompetencySchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  sequence: z.number().int().min(0).max(1000).optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const rubricCriterionSchema = z.object({
  name: z.string().trim().min(1).max(120),
  sequence: z.number().int().min(0).max(1000).optional(),
});
export const createRubricSchema = z.object({
  name: z.string().trim().min(1).max(120),
  learning_area_id: z.string().uuid().optional(),
  scale_id: z.string().uuid().optional(),
  derivation_rule: z.enum(['avg_round', 'lowest', 'highest']).optional(),
  criteria: z.array(rubricCriterionSchema).max(100).optional(),
});
export const updateRubricSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  learning_area_id: z.string().uuid().nullable().optional(),
  scale_id: z.string().uuid().nullable().optional(),
  derivation_rule: z.enum(['avg_round', 'lowest', 'highest']).optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export const setRubricCriteriaSchema = z.object({
  criteria: z.array(rubricCriterionSchema).max(100),
});

export const createAssessmentTargetSchema = z.object({
  term_id: z.string().uuid(),
  class_id: z.string().uuid(),
  learning_area_id: z.string().uuid(),
  strand_id: z.string().uuid().optional(),
  sub_strand_id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  mode: z.enum(['marks', 'level', 'rubric']).optional(),
  max_marks: z.number().int().min(1).max(10000).nullable().optional(),
  teacher_id: z.string().uuid().optional(),
});

export const assessmentResultSchema = z.object({
  learner_id: z.string().uuid(),
  score: z.number().int().min(0).nullable().optional(),
  level: z.string().trim().max(20).nullable().optional(),
  status: z.enum(['entered', 'absent', 'exempt']).optional(),
  remark: z.string().trim().max(1000).nullable().optional(),
  rubric: z.array(z.object({
    criterion_id: z.string().uuid(),
    level: z.string().trim().min(1).max(20),
  })).optional(),
});
export const submitAssessmentResultsSchema = z.object({
  results: z.array(assessmentResultSchema).min(1).max(1000),
});

export const reviewAssessmentTargetSchema = z
  .object({
    decision: z.enum(['approved', 'returned']),
    comment: z.string().trim().max(1000).optional(),
  })
  .refine((v) => v.decision !== 'returned' || !!v.comment?.trim(), {
    message: 'A comment is required when returning a target',
    path: ['comment'],
  });

// ---------- CBC report forms ----------
export const generateReportFormsSchema = z.object({
  term_id: z.string().uuid(),
  class_id: z.string().uuid(),
  template_id: z.string().uuid().optional(),
});

export const reportFormListQuery = listQuery.extend({
  term_id: z.string().uuid().optional(),
  class_id: z.string().uuid().optional(),
  status: z.enum(['draft', 'approved', 'published']).optional(),
});

export const updateReportRemarksSchema = z.object({
  class_teacher_remark: z.string().trim().max(2000).nullable().optional(),
  principal_remark: z.string().trim().max(2000).nullable().optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const publishReportFormsSchema = z.object({
  term_id: z.string().uuid(),
  class_id: z.string().uuid(),
});

// ---------- fee structures ----------
export const feeCategoryListQuery = listQuery.extend({
  is_active: z.coerce.boolean().optional(),
});
export const createFeeCategorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  code: z.string().trim().max(30).optional(),
  is_active: z.boolean().optional(),
});
export const updateFeeCategorySchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  code: z.string().trim().max(30).nullable().optional(),
  is_active: z.boolean().optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const feeStructureListQuery = listQuery.extend({
  academic_year_id: z.string().uuid().optional(),
  term_id: z.string().uuid().optional(),
  grade_level_id: z.string().uuid().optional(),
  residence: z.enum(['day', 'boarder', 'all']).optional(),
  is_active: z.coerce.boolean().optional(),
});
export const feeStructureItemSchema = z.object({
  category_id: z.string().uuid(),
  amount_cents: z.number().int().min(0).max(100000000),
});
export const createFeeStructureSchema = z.object({
  academic_year_id: z.string().uuid(),
  term_id: z.string().uuid().optional(),
  grade_level_id: z.string().uuid().optional(),
  residence: z.enum(['day', 'boarder', 'all']).optional(),
  name: z.string().trim().min(1).max(120),
  is_active: z.boolean().optional(),
  items: z.array(feeStructureItemSchema).max(100).optional(),
});
export const updateFeeStructureSchema = z.object({
  academic_year_id: z.string().uuid().optional(),
  term_id: z.string().uuid().nullable().optional(),
  grade_level_id: z.string().uuid().nullable().optional(),
  residence: z.enum(['day', 'boarder', 'all']).optional(),
  name: z.string().trim().min(1).max(120).optional(),
  is_active: z.boolean().optional(),
  items: z.array(feeStructureItemSchema).max(100).optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

// ---------- invoices and receipts ----------
export const generateInvoicesSchema = z.object({
  term_id: z.string().uuid(),
  grade_level_id: z.string().uuid().optional(),
  dry_run: z.boolean().optional(),
});

export const invoiceListQuery = listQuery.extend({
  term_id: z.string().uuid().optional(),
  student_id: z.string().uuid().optional(),
  status: z.enum(['open', 'part_paid', 'paid', 'void']).optional(),
});

export const voidInvoiceSchema = z.object({
  reason: z.string().trim().min(3).max(500),
});

export const createPaymentSchema = z.object({
  student_id: z.string().uuid(),
  amount_cents: z.number().int().min(1).max(100000000),
  method: z.enum(['mpesa', 'bank', 'cash', 'card', 'other']),
  reference: z.string().trim().max(100).optional(),
  received_on: isoDate.optional(),
  allocation_invoice_id: z.string().uuid().optional(),
});

export const reversePaymentSchema = z.object({
  reason: z.string().trim().min(3).max(500),
});

export const paymentListQuery = listQuery.extend({
  student_id: z.string().uuid().optional(),
  status: z.enum(['posted', 'reversed']).optional(),
  method: z.enum(['mpesa', 'bank', 'cash', 'card', 'other']).optional(),
});

// ---------- M-Pesa callback ----------
export const mpesaCallbackSchema = z
  .object({
    TransID: z.string().trim().min(1).optional(),
    TransAmount: z.union([z.string(), z.number()]).optional(),
    BillRefNumber: z.string().trim().optional(),
    MSISDN: z.string().trim().optional(),
  })
  .passthrough();

export const allocateUnallocatedPaymentSchema = z.object({
  student_id: z.string().uuid(),
});

// ---------- expense management ----------
export const expenseCategorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  code: z.string().trim().max(30).optional(),
  is_active: z.boolean().optional(),
});
export const updateExpenseCategorySchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  code: z.string().trim().max(30).nullable().optional(),
  is_active: z.boolean().optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const expenseListQuery = listQuery.extend({
  term_id: z.string().uuid().optional(),
  category_id: z.string().uuid().optional(),
  status: z.enum(['draft', 'pending', 'approved', 'rejected', 'paid']).optional(),
  from: isoDate.optional(),
  to: isoDate.optional(),
});
export const createExpenseSchema = z.object({
  category_id: z.string().uuid(),
  term_id: z.string().uuid().optional(),
  vendor: z.string().trim().max(120).optional(),
  description: z.string().trim().min(2).max(500),
  amount_cents: z.number().int().min(1).max(100000000),
  expense_date: isoDate,
  attachment_url: z.string().trim().url().optional(),
  status: z.enum(['draft', 'pending']).optional(),
});
export const updateExpenseSchema = z.object({
  category_id: z.string().uuid().optional(),
  term_id: z.string().uuid().nullable().optional(),
  vendor: z.string().trim().max(120).nullable().optional(),
  description: z.string().trim().min(2).max(500).optional(),
  amount_cents: z.number().int().min(1).max(100000000).optional(),
  expense_date: isoDate.optional(),
  attachment_url: z.string().trim().url().nullable().optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export const expenseDecisionSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

// ---------- financial reports ----------
export const financialReportQuery = z.object({
  from: isoDate.optional(),
  to: isoDate.optional(),
  term_id: z.string().uuid().optional(),
  format: z.enum(['json', 'csv']).optional(),
});

// ---------- notifications ----------
export const notificationListQuery = listQuery.extend({
  unread_only: z.coerce.boolean().optional(),
});

// ---------- library management ----------
export const bookListQuery = listQuery.extend({
  category: z.string().trim().max(50).optional(),
});
export const createBookSchema = z.object({
  isbn: z.string().trim().max(30).optional(),
  title: z.string().trim().min(1).max(200),
  author: z.string().trim().max(120).optional(),
  category: z.string().trim().max(50).optional(),
  publisher: z.string().trim().max(120).optional(),
  publication_year: z.number().int().min(1000).max(2100).optional(),
  total_copies: z.number().int().min(1).max(100000).optional(),
});
export const updateBookSchema = z.object({
  isbn: z.string().trim().max(30).nullable().optional(),
  title: z.string().trim().min(1).max(200).optional(),
  author: z.string().trim().max(120).nullable().optional(),
  category: z.string().trim().max(50).nullable().optional(),
  publisher: z.string().trim().max(120).nullable().optional(),
  publication_year: z.number().int().min(1000).max(2100).nullable().optional(),
  total_copies: z.number().int().min(1).max(100000).optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const loanBookSchema = z
  .object({
    book_id: z.string().uuid(),
    student_id: z.string().uuid().optional(),
    staff_id: z.string().uuid().optional(),
    due_at: isoDate,
  })
  .refine((v) => !!v.student_id !== !!v.staff_id, {
    message: 'Provide exactly one of student_id or staff_id',
  });

export const returnLoanSchema = z.object({
  lost: z.boolean().optional(),
});
export const libraryFineSchema = z.object({
  amount_cents: z.number().int().min(1).max(100000000),
  reason: z.string().trim().min(1).max(500),
});

// ---------- inventory management ----------
export const inventoryListQuery = listQuery.extend({
  category: z.string().trim().max(50).optional(),
  location: z.string().trim().max(50).optional(),
  low_stock: z.coerce.boolean().optional(),
});
export const createInventoryItemSchema = z.object({
  sku: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(200),
  category: z.string().trim().max(50).optional(),
  location: z.string().trim().max(100).optional(),
  unit: z.string().trim().min(1).max(30).optional(),
  quantity: z.number().int().min(0).max(100000000).optional(),
  reorder_level: z.number().int().min(0).max(100000000).optional(),
});
export const updateInventoryItemSchema = z.object({
  sku: z.string().trim().min(1).max(50).optional(),
  name: z.string().trim().min(1).max(200).optional(),
  category: z.string().trim().max(50).nullable().optional(),
  location: z.string().trim().max(100).nullable().optional(),
  unit: z.string().trim().min(1).max(30).optional(),
  reorder_level: z.number().int().min(0).max(100000000).optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export const inventoryMovementSchema = z.object({
  type: z.enum(['receipt', 'issue', 'adjustment', 'transfer', 'loss']),
  quantity_delta: z.number().int().min(-100000000).max(100000000).refine((v) => v !== 0, 'Quantity delta cannot be zero'),
  reason: z.string().trim().max(500).optional(),
  reference: z.string().trim().max(100).optional(),
});

// ---------- boarding management ----------
export const createDormitorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  gender: z.string().trim().max(20).optional(),
  is_active: z.boolean().optional(),
});
export const updateDormitorySchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  gender: z.string().trim().max(20).nullable().optional(),
  is_active: z.boolean().optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export const createBoardingRoomSchema = z.object({
  name: z.string().trim().min(1).max(100),
  capacity: z.number().int().min(0).max(1000).optional(),
});
export const createBoardingBedSchema = z.object({
  label: z.string().trim().min(1).max(50),
  status: z.enum(['available', 'occupied', 'maintenance']).optional(),
});
export const assignBoardingBedSchema = z.object({
  student_id: z.string().uuid(),
  bed_id: z.string().uuid(),
  term_id: z.string().uuid().optional(),
  start_date: isoDate,
});
export const boardingAttendanceSchema = z.object({
  student_id: z.string().uuid(),
  date: isoDate,
  status: z.enum(['present', 'absent', 'late', 'excused']),
  note: z.string().trim().max(500).optional(),
});

// ---------- transport management ----------
export const createVehicleSchema = z.object({
  registration_no: z.string().trim().min(1).max(30),
  make: z.string().trim().max(50).optional(),
  model: z.string().trim().max(50).optional(),
  capacity: z.number().int().min(0).max(1000).optional(),
  status: z.enum(['active', 'maintenance', 'inactive']).optional(),
});
export const updateVehicleSchema = z.object({
  registration_no: z.string().trim().min(1).max(30).optional(),
  make: z.string().trim().max(50).nullable().optional(),
  model: z.string().trim().max(50).nullable().optional(),
  capacity: z.number().int().min(0).max(1000).optional(),
  status: z.enum(['active', 'maintenance', 'inactive']).optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const createDriverSchema = z.object({
  staff_id: z.string().uuid().optional(),
  full_name: z.string().trim().min(1).max(120),
  phone: z.string().trim().max(30).optional(),
  license_no: z.string().trim().max(50).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});
export const createTransportRouteSchema = z.object({
  name: z.string().trim().min(1).max(100),
  vehicle_id: z.string().uuid().optional(),
  driver_id: z.string().uuid().optional(),
  is_active: z.boolean().optional(),
});
export const createRouteStopSchema = z.object({
  name: z.string().trim().min(1).max(100),
  sequence: z.number().int().min(0).max(1000).optional(),
  fare_cents: z.number().int().min(0).max(100000000).optional(),
});
export const createTransportAssignmentSchema = z
  .object({
    student_id: z.string().uuid().optional(),
    staff_id: z.string().uuid().optional(),
    route_id: z.string().uuid(),
    stop_id: z.string().uuid().optional(),
    vehicle_id: z.string().uuid().optional(),
    term_id: z.string().uuid().optional(),
  })
  .refine((v) => !!v.student_id !== !!v.staff_id, {
    message: 'Provide exactly one of student_id or staff_id',
  });

// ---------- medical records ----------
export const updateMedicalProfileSchema = z.object({
  blood_group: z.string().trim().max(10).nullable().optional(),
  allergies: z.string().trim().max(2000).nullable().optional(),
  chronic_conditions: z.string().trim().max(2000).nullable().optional(),
  emergency_contact_name: z.string().trim().max(120).nullable().optional(),
  emergency_contact_phone: z.string().trim().max(30).nullable().optional(),
  insurance_details: z.string().trim().max(2000).nullable().optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const createMedicalEventSchema = z.object({
  event_type: z.string().trim().min(1).max(50),
  occurred_at: z.string().datetime({ offset: true }).optional(),
  summary: z.string().trim().min(1).max(5000),
  treatment: z.string().trim().max(5000).nullable().optional(),
  follow_up_at: z.string().datetime({ offset: true }).nullable().optional(),
});

export const medicalBreakGlassSchema = z.object({
  reason: z.string().trim().min(10).max(1000),
});

// ---------- discipline management ----------
export const disciplineIncidentListQuery = listQuery.extend({
  student_id: z.string().uuid().optional(),
  status: z.enum(['open', 'investigating', 'resolved', 'closed']).optional(),
});
export const createDisciplineCategorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  severity: z.enum(['minor', 'major', 'critical']).optional(),
});
export const createDisciplineIncidentSchema = z.object({
  student_id: z.string().uuid(),
  category_id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(5000),
  occurred_at: z.string().datetime({ offset: true }).optional(),
});
export const updateDisciplineIncidentSchema = z.object({
  category_id: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().min(1).max(5000).optional(),
  status: z.enum(['open', 'investigating', 'resolved', 'closed']).optional(),
  resolution: z.string().trim().max(5000).nullable().optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export const createDisciplineActionSchema = z.object({
  action_type: z.string().trim().min(1).max(100),
  details: z.string().trim().max(5000).optional(),
});

// ---------- timetable management ----------
export const createTimetablePeriodSchema = z.object({
  name: z.string().trim().min(1).max(50),
  start_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  end_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  is_break: z.boolean().optional(),
  sequence: z.number().int().min(0).max(100).optional(),
});
export const createTimetableRoomSchema = z.object({
  name: z.string().trim().min(1).max(100),
  type: z.string().trim().max(50).optional(),
  capacity: z.number().int().min(0).max(10000).optional(),
});
export const createTimetableEntrySchema = z
  .object({
    term_id: z.string().uuid(),
    class_id: z.string().uuid(),
    subject_id: z.string().uuid().optional(),
    teacher_id: z.string().uuid().optional(),
    room_id: z.string().uuid().optional(),
    day_of_week: z.number().int().min(1).max(7),
    period_id: z.string().uuid(),
  });

// ---------- announcements and communication ----------
export const announcementListQuery = listQuery.extend({
  status: z.enum(['draft', 'published', 'archived']).optional(),
  audience: z.enum(['all', 'staff', 'parents', 'students']).optional(),
});
export const createAnnouncementSchema = z.object({
  title: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(10000),
  audience: z.enum(['all', 'staff', 'parents', 'students']).optional(),
  status: z.enum(['draft', 'published']).optional(),
});
export const updateAnnouncementSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  body: z.string().trim().min(1).max(10000).optional(),
  audience: z.enum(['all', 'staff', 'parents', 'students']).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export const createMessageThreadSchema = z.object({
  subject: z.string().trim().min(1).max(200),
  student_id: z.string().uuid().optional(),
  message: z.string().trim().min(1).max(5000),
});
export const createMessageSchema = z.object({
  body: z.string().trim().min(1).max(5000),
});

// ---------- SMS and email notifications ----------
export const sendNotificationSchema = z
  .object({
    channel: z.enum(['email', 'sms']),
    recipient: z.string().trim().min(3).max(254),
    subject: z.string().trim().max(200).optional(),
    body: z.string().trim().min(1).max(5000),
  })
  .refine((v) => v.channel !== 'email' || !!v.recipient.includes('@'), {
    message: 'Email recipient must be a valid email address',
    path: ['recipient'],
  });

// ---------- admissions, assignments, calendar, documents, houses, outcomes ----------
export const createApplicationSchema = z.object({
  intake_id: z.string().uuid().optional(),
  learner_first_name: z.string().trim().min(1).max(80),
  learner_last_name: z.string().trim().min(1).max(80),
  dob: isoDate.optional(),
  gender: z.string().trim().max(20).optional(),
  previous_school: z.string().trim().max(120).optional(),
  applicant_email: z.string().trim().email().optional(),
  applicant_phone: z.string().trim().max(30).optional(),
  consent_photo: z.boolean().optional(),
});
export const updateApplicationSchema = z.object({
  status: z.enum(['submitted', 'under_review', 'interview', 'offered', 'accepted', 'enrolled', 'waitlisted', 'declined', 'withdrawn']).optional(),
  previous_school: z.string().trim().max(120).nullable().optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const createAssignmentSchema = z.object({
  class_id: z.string().uuid(),
  subject_id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).optional(),
  due_at: z.string().datetime({ offset: true }).optional(),
  max_marks: z.number().int().min(0).max(10000).optional(),
});
export const submitAssignmentSchema = z.object({
  student_id: z.string().uuid().optional(),
  file_url: z.string().trim().url().optional(),
  score: z.number().int().min(0).max(10000).nullable().optional(),
  feedback: z.string().trim().max(5000).nullable().optional(),
});

export const createCalendarEventSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).optional(),
  starts_at: z.string().datetime({ offset: true }),
  ends_at: z.string().datetime({ offset: true }).optional(),
  audience: z.enum(['all', 'staff', 'parents', 'students']).optional(),
}).refine((value) => !value.ends_at || Date.parse(value.ends_at) >= Date.parse(value.starts_at), {
  message: 'Event end must be after its start',
  path: ['ends_at'],
});
export const calendarEventListQuery = z.object({
  audience: z.enum(['all', 'staff', 'parents', 'students']).optional(),
  from: z.string().datetime({ offset: true }).optional(),
  to: z.string().datetime({ offset: true }).optional(),
}).refine((value) => !value.from || !value.to || Date.parse(value.to) >= Date.parse(value.from), {
  message: 'End date must be after start date',
  path: ['to'],
});
export const createDocumentSchema = z.object({
  owner_type: z.string().trim().min(1).max(50),
  owner_id: z.string().uuid(),
  name: z.string().trim().min(1).max(200),
  url: z.string().trim().url(),
  mime_type: z.string().trim().max(100).optional(),
  size_bytes: z.number().int().min(0).optional(),
});
export const createHouseSchema = z.object({
  name: z.string().trim().min(1).max(100),
  colour: z.string().trim().max(30).optional(),
});
export const createLearningOutcomeSchema = z.object({
  sub_strand_id: z.string().uuid(),
  code: z.string().trim().min(1).max(30),
  description: z.string().trim().min(1).max(2000),
});

// ---------- public website contact / enquiry ----------
export const contactMessageSchema = z.object({
  name: z.string().trim().min(2).max(120, 'Name must be between 2 and 120 characters'),
  email: z.string().trim().email('Enter a valid email address').max(254),
  phone: z.string().trim().min(6).max(30, 'Enter a valid phone number'),
  subject: z.string().trim().min(1).max(160),
  message: z.string().trim().min(10).max(3000, 'Message must be between 10 and 3000 characters'),
  consent: z.boolean().refine((v) => v === true, { message: 'You must consent to our privacy policy to submit this form' }),
});
export type ContactMessageInput = z.infer<typeof contactMessageSchema>;

// ---------- response shapes ----------
export interface MeResponse {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  photo_url: string | null;
  roles: string[];
  permissions: Record<string, string[]>; // permission key -> scopes
  must_change_password: boolean;
}

export interface UserSummary {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  status: 'active' | 'inactive' | 'locked';
  must_change_password: boolean;
  last_login_at: string | null;
  created_at: string;
  roles: string[];
}

export interface RoleSummary {
  id: string;
  name: string;
  description: string | null;
  is_system: boolean;
  permission_count: number;
  user_count: number;
}

export interface AuditEntry {
  id: string;
  user_id: string | null;
  user_name: string | null;
  action: string;
  resource: string;
  resource_id: string | null;
  old_values: unknown;
  new_values: unknown;
  ip: string | null;
  created_at: string;
}

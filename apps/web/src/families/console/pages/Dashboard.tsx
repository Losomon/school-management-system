import { useAuth } from '../../../lib/auth';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { Card, CardBody, StatCard, Badge, Button, Alert, Skeleton, EmptyState } from '../../../components/ui';
import {
  Users,
  UserCheck,
  BookOpen,
  CreditCard,
  Calendar,
  ClipboardList,
  FileText,
  TrendingUp,
  AlertCircle,
  Shield,
  GraduationCap,
  Building2,
  HeartPulse,
  Bus,
  Package,
  Library,
  Award,
  ClipboardCheck,
  LayoutDashboard,
  BarChart3,
} from 'lucide-react';

interface ParentDashboard {
  selected_child: { id: string; admissionNo: string; firstName: string; middleName: string | null; lastName: string; status: string } | null;
  children: { id: string; admissionNo: string; firstName: string; middleName: string | null; lastName: string; className?: string }[];
  fee_balance_cents: number;
  attendance: { sessions: number; present: number; rate_percent: number | null };
  latest_published_report: { id: string; term: string; status: string } | null;
}

interface StudentDashboard {
  student: {
    id: string;
    admissionNo: string;
    firstName: string;
    middleName: string | null;
    lastName: string;
    className: string;
    photoUrl?: string;
  };
  attendance: { rate_percent: number; present: number; total: number };
  fee_balance_cents: number;
  assignments: { id: string; title: string; dueAt: string; subject: string }[];
  latest_results: { subject: string; level: string; term: string }[];
  announcements: { id: string; title: string; body: string; createdAt: string }[];
}

interface TeacherDashboard {
  teacher: {
    id: string;
    firstName: string;
    lastName: string;
    employeeNo: string;
  };
  todays_classes: { id: string; name: string; period: string; subject: string; attendanceTaken: boolean }[];
  pending_marks: { id: string; assessment: string; className: string; dueDate: string }[];
  announcements: { id: string; title: string; createdAt: string }[];
}

interface AdminDashboard {
  stats: {
    students: number;
    teachers: number;
    classes: number;
    attendance_rate: number;
    fee_collection: number;
    fee_outstanding: number;
  };
  recent_activity: { action: string; resource: string; user: string; time: string }[];
  pending_actions: { type: string; count: number; label: string }[];
}

export default function Dashboard() {
  const { user } = useAuth();
  const [parent, setParent] = useState<ParentDashboard | null>(null);
  const [student, setStudent] = useState<StudentDashboard | null>(null);
  const [teacher, setTeacher] = useState<TeacherDashboard | null>(null);
  const [admin, setAdmin] = useState<AdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        if (user?.roles.includes('PARENT')) {
          const data = await api<ParentDashboard>(`/parent/dashboard${studentId ? `?student_id=${studentId}` : ''}`);
          setParent(data);
        } else if (user?.roles.includes('STUDENT')) {
          const data = await api<StudentDashboard>('/student/dashboard');
          setStudent(data);
        } else if (user?.roles.includes('TEACHER') || user?.roles.includes('CLASS_TEACHER')) {
          const data = await api<TeacherDashboard>('/teacher/dashboard');
          setTeacher(data);
        } else {
          const data = await api<AdminDashboard>('/dashboard/admin');
          setAdmin(data);
        }
        setError(null);
      } catch (e) {
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [user, studentId]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex items-center justify-between">
          <Skeleton variant="text" width="200" />
          <Skeleton variant="text" width="150" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <Skeleton variant="card" key={i} />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton variant="card" />
          <Skeleton variant="card" />
        </div>
      </div>
    );
  }

  // Parent Dashboard
  if (user?.roles.includes('PARENT')) {
    const child = parent?.selected_child;
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Parent Dashboard</h1>
            <p className="text-slate-600">Welcome back, {user?.name}</p>
          </div>
          {parent?.children.length ? (
            <div className="flex items-center gap-3">
              <label htmlFor="child-select" className="text-sm font-medium text-slate-700">
                Select child:
              </label>
              <select
                id="child-select"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="input w-auto"
              >
                {parent.children.map((c) => (
                  <option key={c.id} value={c.id}>
                    {[c.firstName, c.middleName, c.lastName].filter(Boolean).join(' ')} ({c.className || c.admissionNo})
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>

        {error && <Alert>{error}</Alert>}

        {child ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Fee Balance"
                value={`KSh ${(parent?.fee_balance_cents ?? 0) / 1000}K`.replace('K', ',').replace('.', ',')}
                icon={<CreditCard size={24} />}
                trend={{ value: 0, label: 'Current term' }}
              />
              <StatCard
                label="Attendance"
                value={`${parent?.attendance.rate_percent ?? '--'}%`}
                icon={<Calendar size={24} />}
                trend={{ value: 0, label: `${parent?.attendance.present ?? 0}/${parent?.attendance.sessions ?? 0} sessions` }}
              />
              <StatCard
                label="Latest Report"
                value={parent?.latest_published_report ? 'Published' : 'Not available'}
                icon={<FileText size={24} />}
              />
              <StatCard
                label="Announcements"
                value={parent?.children.length > 0 ? 'Check portal' : '—'}
                icon={<ClipboardList size={24} />}
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardBody>
                  <h3 className="font-semibold text-slate-900 mb-4">Quick Actions</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Button variant="outline" className="h-24 flex flex-col items-center justify-center gap-2" onClick={() => window.location.href = '/fees'}>
                      <CreditCard size={28} />
                      <span>View Fees</span>
                    </Button>
                    <Button variant="outline" className="h-24 flex flex-col items-center justify-center gap-2" onClick={() => window.location.href = '/attendance'}>
                      <Calendar size={28} />
                      <span>Attendance</span>
                    </Button>
                    <Button variant="outline" className="h-24 flex flex-col items-center justify-center gap-2" onClick={() => window.location.href = '/report-forms'}>
                      <FileText size={28} />
                      <span>Report Cards</span>
                    </Button>
                    <Button variant="outline" className="h-24 flex flex-col items-center justify-center gap-2" onClick={() => window.location.href = '/communication'}>
                      <ClipboardList size={28} />
                      <span>Messages</span>
                    </Button>
                  </div>
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <h3 className="font-semibold text-slate-900 mb-4">Recent Announcements</h3>
                  <EmptyState
                    icon={<ClipboardList size={32} className="text-slate-300" />}
                    title="No announcements"
                    description="School announcements will appear here"
                  />
                </CardBody>
              </Card>
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <Users size={32} className="text-slate-400" />
            </div>
            <h3 className="mt-4 font-medium text-slate-900">No linked students</h3>
            <p className="mt-1 text-slate-500">Contact the school administration to link your children.</p>
          </div>
        )}
      </div>
    );
  }

  // Student Dashboard
  if (user?.roles.includes('STUDENT')) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Student Portal</h1>
            <p className="text-slate-600">
              {student?.student ? `${student.student.firstName} ${student.student.lastName} · ${student.student.className}` : 'Welcome back'}
            </p>
          </div>
        </div>

        {error && <Alert>{error}</Alert>}

        {student?.student && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Attendance"
                value={`${student.attendance.rate_percent}%`}
                icon={<Calendar size={24} />}
                trend={{ value: 0, label: `${student.attendance.present}/${student.attendance.total} sessions` }}
              />
              <StatCard
                label="Fee Balance"
                value={`KSh ${(student.fee_balance_cents ?? 0) / 1000}K`.replace('K', ',').replace('.', ',')}
                icon={<CreditCard size={24} />}
              />
              <StatCard
                label="Assignments"
                value={student.assignments.length}
                icon={<ClipboardList size={24} />}
                trend={student.assignments.length > 0 ? { value: 0, label: 'Due soon' } : null}
              />
              <StatCard
                label="Results"
                value={student.latest_results.length}
                icon={<FileText size={24} />}
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardBody>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-900">Upcoming Assignments</h3>
                    <Button variant="ghost" size="sm" onClick={() => window.location.href = '/assignments'}>
                      View all
                    </Button>
                  </div>
                  {student.assignments.length > 0 ? (
                    <div className="space-y-3">
                      {student.assignments.slice(0, 5).map((assignment) => (
                        <div key={assignment.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                          <div>
                            <p className="font-medium text-slate-900">{assignment.title}</p>
                            <p className="text-sm text-slate-500">{assignment.subject} · Due {new Date(assignment.dueAt).toLocaleDateString()}</p>
                          </div>
                          <Badge variant="warning">Pending</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon={<ClipboardList size={32} />} title="No assignments" description="Your assignments will appear here" />
                  )}
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-900">Latest Results</h3>
                    <Button variant="ghost" size="sm" onClick={() => window.location.href = '/results'}>
                      View all
                    </Button>
                  </div>
                  {student.latest_results.length > 0 ? (
                    <div className="space-y-3">
                      {student.latest_results.slice(0, 5).map((result, index) => (
                        <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                          <div>
                            <p className="font-medium text-slate-900">{result.subject}</p>
                            <p className="text-sm text-slate-500">{result.term}</p>
                          </div>
                          <Badge variant="primary">{result.level}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon={<FileText size={32} />} title="No results" description="Published results will appear here" />
                  )}
                </CardBody>
              </Card>
            </div>
          </>
        )}
      </div>
    );
  }

  // Teacher Dashboard
  if (user?.roles.includes('TEACHER') || user?.roles.includes('CLASS_TEACHER')) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Teacher Dashboard</h1>
            <p className="text-slate-600">
              {teacher?.teacher ? `${teacher.teacher.firstName} ${teacher.teacher.lastName} · ${teacher.teacher.employeeNo}` : 'Welcome back'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => window.location.href = '/attendance'}>
              <Calendar size={18} /> Take Attendance
            </Button>
            <Button onClick={() => window.location.href = '/assessment/record'}>
              <ClipboardCheck size={18} /> Enter Marks
            </Button>
          </div>
        </div>

        {error && <Alert>{error}</Alert>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Today's Classes"
            value={teacher?.todays_classes.length ?? 0}
            icon={<BookOpen size={24} />}
            trend={{ value: 0, label: (teacher?.todays_classes ?? []).filter((c) => !c.attendanceTaken).length > 0 ? 'Attendance pending' : 'All done' }}
          />
          <StatCard
            label="Pending Marks"
            value={teacher?.pending_marks.length ?? 0}
            icon={<ClipboardCheck size={24} />}
            trend={(teacher?.pending_marks?.length ?? 0) > 0 ? { value: 0, label: 'Due this week' } : null}
          />
          <StatCard
            label="Announcements"
            value={teacher?.announcements.length ?? 0}
            icon={<ClipboardList size={24} />}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardBody>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900">Today's Schedule</h3>
                <Button variant="ghost" size="sm" onClick={() => window.location.href = '/timetable'}>
                  View timetable
                </Button>
              </div>
              {(teacher?.todays_classes?.length ?? 0) > 0 ? (
                <div className="space-y-3">
                  {teacher!.todays_classes.map((cls) => (
                    <div key={cls.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <BookOpen size={18} />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{cls.name}</p>
                          <p className="text-sm text-slate-500">{cls.period} · {cls.subject}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={cls.attendanceTaken ? 'success' : 'warning'}>
                          {cls.attendanceTaken ? 'Attendance done' : 'Take attendance'}
                        </Badge>
                        <Button variant="ghost" size="sm" onClick={() => window.location.href = `/attendance/session/${cls.id}`}>
                          <ClipboardList size={16} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<Calendar size={32} />} title="No classes today" description="Enjoy your free day!" />
              )}
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900">Marks Due This Week</h3>
                <Button variant="ghost" size="sm" onClick={() => window.location.href = '/assessment/record'}>
                  View all
                </Button>
              </div>
              {(teacher?.pending_marks?.length ?? 0) > 0 ? (
                <div className="space-y-3">
                  {teacher!.pending_marks.slice(0, 5).map((mark) => (
                    <div key={mark.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                      <div>
                        <p className="font-medium text-slate-900">{mark.assessment}</p>
                        <p className="text-sm text-slate-500">{mark.className} · Due {new Date(mark.dueDate).toLocaleDateString()}</p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => window.location.href = `/assessment/record/${mark.id}`}>
                        Enter marks
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<ClipboardCheck size={32} />} title="No pending marks" description="All caught up!" />
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    );
  }

  // Admin / Default Dashboard
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="text-slate-600">Welcome back, {user?.name}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.location.href = '/students'}>
            <Users size={18} /> Students
          </Button>
          <Button onClick={() => window.location.href = '/admissions'}>
            <GraduationCap size={18} /> Admissions
          </Button>
        </div>
      </div>

      {error && <Alert>{error}</Alert>}

      {admin && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard
              label="Total Students"
              value={admin.stats.students.toLocaleString()}
              icon={<Users size={24} />}
            />
            <StatCard
              label="Teachers"
              value={admin.stats.teachers}
              icon={<UserCheck size={24} />}
            />
            <StatCard
              label="Classes"
              value={admin.stats.classes}
              icon={<BookOpen size={24} />}
            />
            <StatCard
              label="Attendance Rate"
              value={`${admin.stats.attendance_rate}%`}
              icon={<Calendar size={24} />}
              trend={admin.stats.attendance_rate >= 95 ? { value: 0, label: 'Target met' } : { value: -1, label: 'Below target' }}
            />
            <StatCard
              label="Fee Collection"
              value={`KSh ${(admin.stats.fee_collection / 100000).toFixed(1)}M`}
              icon={<CreditCard size={24} />}
            />
            <StatCard
              label="Outstanding"
              value={`KSh ${(admin.stats.fee_outstanding / 100000).toFixed(1)}M`}
              icon={<AlertCircle size={24} />}
              trend={admin.stats.fee_outstanding > 0 ? { value: -1, label: 'Action needed' } : null}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardBody>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-900">Pending Actions</h3>
                  <Button variant="ghost" size="sm" onClick={() => window.location.href = '/settings/audit-log'}>
                    View all
                  </Button>
                </div>
                {admin.pending_actions.length > 0 ? (
                  <div className="space-y-3">
                    {admin.pending_actions.map((action, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Shield size={18} />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{action.label}</p>
                            <p className="text-sm text-slate-500">{action.type}</p>
                          </div>
                        </div>
                        <Badge variant="warning">{action.count}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={<Shield size={32} />} title="No pending actions" description="All clear!" />
                )}
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-900">Recent Activity</h3>
                  <Button variant="ghost" size="sm" onClick={() => window.location.href = '/settings/audit-log'}>
                    View all
                  </Button>
                </div>
                {admin.recent_activity.length > 0 ? (
                  <div className="space-y-3">
                    {admin.recent_activity.slice(0, 5).map((activity, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                        <div>
                          <p className="font-medium text-slate-900">{activity.action} {activity.resource}</p>
                          <p className="text-sm text-slate-500">By {activity.user} · {activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={<LayoutDashboard size={32} />} title="No recent activity" description="Activity will appear here" />
                )}
              </CardBody>
            </Card>
          </div>
        </>
      )}

      {!admin && (
        <Card>
          <CardBody className="text-center py-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <LayoutDashboard size={32} className="text-slate-400" />
            </div>
            <h3 className="mt-4 font-medium text-slate-900">Dashboard loading...</h3>
            <p className="mt-1 text-slate-500">Unable to load admin dashboard data. Please check your permissions.</p>
            <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
              Retry
            </Button>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
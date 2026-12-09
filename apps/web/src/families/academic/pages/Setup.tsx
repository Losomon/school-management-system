import { useAuth } from '../../../lib/auth';
import { Tabs, Tab } from '../../../components/ui';
import { AccessDenied, ContextBar, PageHeader } from '../components';
import { ClassesStreamsTab, YearsTermsTab } from './SetupParts';
import { CompetenciesTab, CurriculumTab, RatingTab, SubjectsTab } from './SetupCurriculum';

export default function Setup() {
  const { can } = useAuth();
  const canSeeSetup =
    can('academic.view') || can('classes.view') || can('subjects.view') || can('curriculum.view');

  if (!canSeeSetup) {
    return (
      <div className="space-y-6">
        <PageHeader title="Academic setup" description="Years, terms, classes, subjects, curriculum and rating scales." />
        <AccessDenied>
          Setup needs <code>academic.view</code>, <code>classes.view</code>,{' '}
          <code>subjects.view</code> or <code>curriculum.view</code>. Teachers normally do not
          configure the school structure — ask the Academic Admin if something is missing.
        </AccessDenied>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic setup"
        description="Configure the school structure once: years and terms, classes and streams, subjects and departments, the CBC curriculum strands and outcomes, rating scales and rubrics, and core competencies. Every write is audited."
      />
      <ContextBar />
      <Tabs defaultValue="years" onChange={() => undefined}>
        <Tab value="years" label="Years & terms">
          <YearsTermsTab />
        </Tab>
        <Tab value="classes" label="Classes & streams">
          <ClassesStreamsTab />
        </Tab>
        <Tab value="subjects" label="Subjects & departments">
          <SubjectsTab />
        </Tab>
        <Tab value="curriculum" label="Curriculum">
          <CurriculumTab />
        </Tab>
        <Tab value="rating" label="Rating scales & rubrics">
          <RatingTab />
        </Tab>
        <Tab value="competencies" label="Competencies">
          <CompetenciesTab />
        </Tab>
      </Tabs>
    </div>
  );
}

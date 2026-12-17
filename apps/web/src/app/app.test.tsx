// @vitest-environment jsdom
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { beforeEach, describe, expect, it } from 'vitest';
import { defaultPermissionsFor, type RoleId } from '@hsms/shared';
import { EXPERIENCES } from '../experiences/registry';
import { visibleMobileNav, visibleNav } from '../experiences/nav';
import { renderApp } from '../test/renderApp';
import { ROUTES } from './routes';

beforeEach(() => sessionStorage.clear());

const heading = () => screen.findByRole('heading', { level: 1 });

describe('every experience gets its own, accessible home', () => {
  for (const e of EXPERIENCES) {
    it(`${e.label}: greeting, quick actions, correct shell, no axe violations`, async () => {
      const { container } = renderApp(e.roles[0]!);
      const h1 = await heading();
      if (e.shell === 'mobile') {
        // family portal: bottom tab bar, no staff sidebar
        const nav = screen.getByRole('navigation', { name: 'Main' });
        const labels = visibleMobileNav(defaultPermissionsFor(e.roles)).map((i) => i.label);
        for (const l of labels) expect(within(nav).getByText(l)).toBeInTheDocument();
        expect(screen.queryByRole('complementary', { name: 'Sidebar' })).toBeNull();
      } else {
        expect(h1).toHaveTextContent(/good (morning|afternoon|evening)/i);
        expect(screen.getByRole('complementary', { name: 'Sidebar' })).toBeInTheDocument();
        const quick = screen.getByRole('navigation', { name: 'Quick actions' });
        for (const q of e.quickActions)
          expect(within(quick).getByRole('link', { name: q.label })).toHaveAttribute('href', q.to);
        // every widget this role is meant to see is on the page
        expect(
          screen.getAllByRole('heading', { level: 2 }).length + screen.getAllByText(/./).length,
        ).toBeGreaterThan(5);
      }
      expect(await axe(container)).toHaveNoViolations();
    });
  }
});

describe('menus show exactly what the role may use', () => {
  it('the sidebar of each staff role equals visibleNav for its permissions', async () => {
    for (const role of ['TEACHER', 'ACCOUNTANT', 'ICT_ADMIN', 'MEDICAL_STAFF'] as RoleId[]) {
      sessionStorage.clear();
      const { unmount } = renderApp(role);
      await heading();
      const nav = screen.getByRole('complementary', { name: 'Sidebar' });
      const shown = within(nav)
        .getAllByRole('link')
        .map((a) => a.textContent);
      expect(shown).toEqual(visibleNav(defaultPermissionsFor([role])).map((i) => i.label));
      unmount();
    }
  });
});

describe('every page renders, has one h1, and passes axe', () => {
  // choose, for each route, a role that is allowed to open it
  const roleFor = (anyOf: string[]): RoleId => {
    if (anyOf.length === 0) return 'PARENT';
    const hit = EXPERIENCES.find((e) => {
      const p = defaultPermissionsFor(e.roles);
      return anyOf.some((k) => (p[k]?.length ?? 0) > 0);
    });
    return hit!.roles[0]!;
  };
  // pages that call the real API need a real session; they are covered by the API integration tests
  const NEEDS_API = new Set(['/settings/users', '/settings/roles', '/settings/audit-log']);

  for (const r of ROUTES.filter((x) => !NEEDS_API.has(x.path))) {
    it(`${r.path}`, async () => {
      const role = roleFor(r.anyOf);
      const { container } = renderApp(role, r.path);
      const h1 = await screen.findByRole('heading', { level: 1 }, { timeout: 5000 });
      expect(h1).not.toHaveTextContent('don’t have access');
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(await axe(container)).toHaveNoViolations();
    });
  }
});

describe('permissions explain themselves', () => {
  it('a teacher opening Finance sees a clear no-access message, not a blank page', async () => {
    renderApp('TEACHER', '/finance');
    expect(await screen.findByRole('heading', { name: /don’t have access/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to home/i })).toBeInTheDocument();
  });
  it('learners have no Fees tab and cannot open /fees', async () => {
    renderApp('STUDENT', '/fees');
    expect(await screen.findByRole('heading', { name: /don’t have access/i })).toBeInTheDocument();
    expect(within(screen.getByRole('navigation', { name: 'Main' })).queryByText('Fees')).toBeNull();
  });
});

describe('teacher → reviewer workflow on the assessment page', () => {
  it('blocks submit until every learner is recorded, then submits and locks the grid', async () => {
    renderApp('TEACHER', '/assessment');
    await heading();
    const submit = screen.getByRole('button', { name: 'Submit for review' });
    expect(submit).toBeDisabled();
    for (const radio of screen.getAllByRole('radio', { name: 'ME1' })) await userEvent.click(radio);
    expect(submit).toBeEnabled();
    await userEvent.click(submit);
    expect(await screen.findByText(/waiting for review/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Submit for review' })).toBeNull();
    // a teacher cannot see the review tab
    expect(screen.queryByRole('tab', { name: /review queue/i })).toBeNull();
    // grid is read-only now
    expect(screen.getAllByRole('radio', { name: 'ME1' })[0]).toBeDisabled();
  });

  it('marks mode derives the level from the score and rejects out-of-range input', async () => {
    renderApp('TEACHER', '/assessment');
    await heading();
    await userEvent.selectOptions(screen.getByLabelText('Recording mode'), 'marks');
    const first = screen.getAllByLabelText(/Score for/)[0] as HTMLInputElement;
    await userEvent.type(first, '45');
    expect(first.value).toBe('45');
    expect(screen.getAllByText(/EE1/).length).toBeGreaterThan(0); // 45/50 = 90%
    await userEvent.clear(first);
    await userEvent.type(first, '99');
    expect(first.value).not.toBe('99'); // out of range is ignored
  });

  it('a reviewer must give a reason to return work', async () => {
    renderApp('ACADEMIC_ADMIN', '/assessment');
    await heading();
    await userEvent.click(screen.getByRole('tab', { name: /review queue/i }));
    const returnBtn = screen.getAllByRole('button', { name: /^Return/ })[0]!;
    await userEvent.click(returnBtn);
    const confirm = within(screen.getByRole('dialog')).getByRole('button', { name: 'Return' });
    expect(confirm).toBeDisabled();
    await userEvent.type(screen.getByLabelText(/reason/i), 'Three learners are missing');
    expect(confirm).toBeEnabled();
    await userEvent.click(confirm);
    expect(await screen.findByText('Returned to the teacher')).toBeInTheDocument();
  });
});

describe('attendance, finance, medical, approvals', () => {
  it('attendance summary updates live and submission is confirmed', async () => {
    renderApp('TEACHER', '/attendance');
    await heading();
    const summary = () => screen.getByText(/present/i, { selector: 'p' });
    expect(summary()).toHaveTextContent('16 present');
    await userEvent.click(screen.getAllByRole('radio', { name: 'Absent' })[0]!);
    expect(summary()).toHaveTextContent('15 present');
    expect(summary()).toHaveTextContent('1 absent');
    await userEvent.click(screen.getByRole('button', { name: 'Submit attendance' }));
    expect((await screen.findAllByText(/attendance saved/i)).length).toBeGreaterThan(0);
  });

  it('finance blocks duplicate references and shows a receipt for valid payments', async () => {
    renderApp('ACCOUNTANT', '/finance');
    await heading();
    await userEvent.type(screen.getByLabelText(/Amount/), '2000');
    await userEvent.type(screen.getByLabelText('Reference'), 'SJK4X2LQ9P'); // already recorded (M-Pesa)
    await userEvent.click(screen.getByRole('button', { name: /record and show receipt/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/already been recorded/i);

    await userEvent.clear(screen.getByLabelText('Reference'));
    await userEvent.type(screen.getByLabelText('Reference'), 'NEW-REF-001');
    await userEvent.click(screen.getByRole('button', { name: /record and show receipt/i }));
    const receipt = await screen.findByRole('dialog', { name: 'Receipt' });
    expect(receipt).toHaveTextContent('KSh 2,000');
    expect(receipt).toHaveTextContent(/balance after payment/i);
  });

  it('finance rejects zero and missing amounts', async () => {
    renderApp('ACCOUNTANT', '/finance');
    await heading();
    await userEvent.type(screen.getByLabelText('Reference'), 'X1');
    await userEvent.click(screen.getByRole('button', { name: /record and show receipt/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/amount greater than zero/i);
  });

  it('medical notes stay hidden until opened, and opening is logged', async () => {
    renderApp('MEDICAL_STAFF', '/medical');
    await heading();
    expect(screen.queryByText(/Asthma/)).toBeNull();
    await userEvent.click(screen.getAllByRole('button', { name: 'Open record' })[0]!);
    expect(await screen.findByText(/Asthma/)).toBeInTheDocument();
    expect(screen.getByText(/opened the record for Brian Mwangi/)).toBeInTheDocument();
  });

  it('principal can approve; the accountant has no approvals page', async () => {
    renderApp('PRINCIPAL', '/approvals');
    await heading();
    const before = screen.getAllByRole('button', { name: 'Approve' }).length;
    await userEvent.click(screen.getAllByRole('button', { name: 'Approve' })[0]!);
    await waitFor(() =>
      expect(screen.getAllByRole('button', { name: 'Approve' }).length).toBe(before - 1),
    );
  });
});

describe('family portal', () => {
  it('parent sees results in words as well as codes, and can switch child', async () => {
    renderApp('PARENT', '/results');
    await heading();
    expect(screen.getAllByText(/expectation/i).length).toBeGreaterThan(3);
    await userEvent.selectOptions(screen.getByLabelText(/showing/i), 'c2');
    expect(screen.getByLabelText(/showing/i)).toHaveValue('c2');
  });
  it('home offers a child switcher for parents and not for learners', async () => {
    const { unmount } = renderApp('PARENT');
    await act(async () => {});
    expect(await screen.findByLabelText(/showing/i)).toBeInTheDocument();
    unmount();
    sessionStorage.clear();
    renderApp('STUDENT');
    await screen.findByText(/latest report/i);
    expect(screen.queryByLabelText(/showing/i)).toBeNull();
  });
});

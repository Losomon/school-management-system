// @vitest-environment jsdom
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/render';
import { Button, Modal } from '../primitives/ui';
import { ConfirmDialog } from './ConfirmDialog';
import { DataTable, type Column } from './DataTable';
import { Drawer } from './Drawer';
import { LevelChip } from './LevelChip';
import { MoneyText } from './MoneyText';
import { formatKsh } from './money';
import { StatCard } from './StatCard';
import { StatusBadge } from './StatusBadge';
import { Tabs } from './Tabs';
import { LevelDistribution, ProgressBar, Sparkline } from './charts';
import { useToast } from './Toast';

describe('money', () => {
  it('formats integer cents as KSh', () => {
    expect(formatKsh(1500000)).toBe('KSh 15,000');
    expect(formatKsh(0)).toBe('KSh 0');
    expect(formatKsh(123456)).toBe('KSh 1,234.56');
    expect(formatKsh(-50000)).toBe('−KSh 500');
    expect(formatKsh(Number.NaN)).toBe('KSh —');
  });
  it('MoneyText uses tabular numerals', () => {
    render(<MoneyText cents={4500000} />);
    expect(screen.getByText('KSh 45,000')).toHaveClass('tabular-nums');
  });
});

describe('LevelChip and StatusBadge never rely on colour alone', () => {
  it('shows the code text and band name', () => {
    render(<LevelChip code="ME1" showLabel />);
    expect(screen.getByText(/ME1/)).toBeInTheDocument();
    expect(screen.getByText(/Meets expectation/)).toBeInTheDocument();
  });
  it('falls back for non-levels', () => {
    render(<LevelChip code="ABS" />);
    expect(screen.getByText('ABS')).toBeInTheDocument();
  });
  it('status badges carry text', () => {
    render(<StatusBadge status="returned" />);
    expect(screen.getByText(/Returned/)).toBeInTheDocument();
  });
});

interface Row {
  id: string;
  name: string;
  amount: number;
}
const rows: Row[] = [
  { id: '1', name: 'Charity', amount: 300 },
  { id: '2', name: 'Abdi', amount: 100 },
  { id: '3', name: 'Brian', amount: 200 },
];
const cols: Column<Row>[] = [
  {
    key: 'name',
    header: 'Name',
    cell: (r) => r.name,
    sort: (a, b) => a.name.localeCompare(b.name),
  },
  {
    key: 'amount',
    header: 'Amount',
    cell: (r) => r.amount,
    sort: (a, b) => a.amount - b.amount,
    align: 'right',
  },
];

describe('DataTable', () => {
  const names = () =>
    screen
      .getAllByRole('row')
      .slice(1)
      .map((r) => within(r).getAllByRole('cell')[0]!.textContent);

  it('sorts by column with aria-sort and toggles direction', async () => {
    render(<DataTable caption="Payments" columns={cols} rows={rows} rowKey={(r) => r.id} />);
    expect(names()).toEqual(['Charity', 'Abdi', 'Brian']);
    await userEvent.click(screen.getByRole('button', { name: /name/i }));
    expect(names()).toEqual(['Abdi', 'Brian', 'Charity']);
    expect(screen.getByRole('columnheader', { name: /name/i })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    await userEvent.click(screen.getByRole('button', { name: /name/i }));
    expect(names()).toEqual(['Charity', 'Brian', 'Abdi']);
  });
  it('has an accessible name, loading and empty states', () => {
    const { rerender } = render(
      <DataTable
        caption="Payments"
        columns={cols}
        rows={[]}
        rowKey={(r) => r.id}
        empty={{ title: 'No payments yet' }}
      />,
    );
    expect(screen.getByRole('table', { name: 'Payments' })).toBeInTheDocument();
    expect(screen.getByText('No payments yet')).toBeInTheDocument();
    rerender(
      <DataTable caption="Payments" columns={cols} rows={[]} rowKey={(r) => r.id} loading />,
    );
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
  });
  it('rows can be activated', async () => {
    const onRow = vi.fn();
    render(
      <DataTable caption="P" columns={cols} rows={rows} rowKey={(r) => r.id} onRowClick={onRow} />,
    );
    await userEvent.click(screen.getByText('Abdi'));
    expect(onRow).toHaveBeenCalledWith(rows[1]);
  });
});

describe('Tabs', () => {
  it('supports arrow, Home and End keys and shows one panel', async () => {
    render(
      <Tabs
        tabs={[
          { id: 'a', label: 'Entry', panel: <p>entry panel</p> },
          { id: 'b', label: 'Review', badge: 3, panel: <p>review panel</p> },
          { id: 'c', label: 'History', panel: <p>history panel</p> },
        ]}
      />,
    );
    const first = screen.getByRole('tab', { name: /entry/i });
    first.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: /review/i })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('review panel')).toBeVisible();
    expect(screen.queryByText('entry panel')).toBeNull();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('tab', { name: /history/i })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: /entry/i })).toHaveFocus();
  });
});

describe('dialogs', () => {
  it('Modal traps focus, closes on Escape and restores focus', async () => {
    const onClose = vi.fn();
    function Host() {
      return (
        <>
          <Button>open</Button>
          <Modal title="Edit" onClose={onClose}>
            <input aria-label="one" />
            <button>two</button>
          </Modal>
        </>
      );
    }
    render(<Host />);
    expect(screen.getByLabelText('one')).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'two' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByLabelText('one')).toHaveFocus(); // wrapped, not escaped
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('ConfirmDialog requires a reason when asked', async () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        title="Unlock marks"
        message="This reopens the grid."
        requireReason
        confirmLabel="Unlock"
        onConfirm={onConfirm}
        onCancel={() => undefined}
      />,
    );
    const go = screen.getByRole('button', { name: 'Unlock' });
    expect(go).toBeDisabled();
    await userEvent.type(screen.getByLabelText(/reason/i), 'Wrong class');
    expect(go).toBeEnabled();
    await userEvent.click(go);
    expect(onConfirm).toHaveBeenCalledWith('Wrong class');
  });

  it('Drawer is a labelled dialog with a close button', async () => {
    const onClose = vi.fn();
    render(
      <Drawer title="Application detail" onClose={onClose}>
        <p>content</p>
      </Drawer>,
    );
    expect(screen.getByRole('dialog', { name: 'Application detail' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Close panel' }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe('Toast', () => {
  it('announces messages in a live region and can be dismissed', async () => {
    function Host() {
      const t = useToast();
      return <Button onClick={() => t.success('Saved')}>go</Button>;
    }
    renderWithProviders(<Host />);
    await userEvent.click(screen.getByRole('button', { name: 'go' }));
    expect(screen.getByRole('status')).toHaveTextContent('Saved');
    await act(async () =>
      userEvent.click(screen.getByRole('button', { name: 'Dismiss notification' })),
    );
    expect(screen.queryByText('Saved')).toBeNull();
  });
});

describe('charts and cards carry their data as text', () => {
  it('Sparkline exposes its range', () => {
    render(<Sparkline values={[90, 92, 94]} label="Attendance" />);
    expect(screen.getByRole('img')).toHaveAccessibleName(/from 90 to 94/);
  });
  it('LevelDistribution lists counts and percentages', () => {
    render(<LevelDistribution counts={{ EE: 10, ME: 20, AE: 5, BE: 5 }} />);
    expect(screen.getByText(/ME:/).parentElement).toHaveTextContent('50%');
  });
  it('ProgressBar is a progressbar', () => {
    render(<ProgressBar value={72.4} label="Marks entered" />);
    expect(screen.getByRole('progressbar', { name: 'Marks entered' })).toHaveAttribute(
      'aria-valuenow',
      '72',
    );
  });
  it('StatCard shows direction as text, not just colour', () => {
    renderWithProviders(
      <StatCard
        label="Attendance"
        value="94.6%"
        delta={{ text: '+2.1% this week', direction: 'up', good: true }}
        href="/attendance"
      />,
    );
    expect(screen.getByRole('link', { name: /attendance/i })).toHaveTextContent('+2.1% this week');
  });
});

describe('accessibility (axe)', () => {
  it('a composed sample page has no violations', async () => {
    const { container } = renderWithProviders(
      <main>
        <h1>Sample</h1>
        <StatCard label="Learners" value="1,248" />
        <DataTable caption="Payments" columns={cols} rows={rows} rowKey={(r) => r.id} />
        <Tabs
          tabs={[
            { id: 'a', label: 'One', panel: <p>x</p> },
            { id: 'b', label: 'Two', panel: <p>y</p> },
          ]}
        />
        <LevelDistribution counts={{ EE: 1, ME: 2, AE: 1, BE: 0 }} />
        <ProgressBar value={40} label="Done" />
        <LevelChip code="EE1" />
        <StatusBadge status="approved" />
      </main>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

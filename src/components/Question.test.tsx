import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Question } from './Question';

describe('Question', () => {
  it('shows the numbered question with Yes, No and Not sure', async () => {
    const onChange = vi.fn();
    render(<Question number={1} text="Are you sick today?" value="no" onChange={onChange} />);
    expect(screen.getByText('1. Are you sick today?')).toHaveClass('oc-q__text');
    // The answers are named by the question itself, so a screen reader reads it with them.
    expect(screen.getByRole('group', { name: '1. Are you sick today?' })).toBeInTheDocument();
    // The chosen answer is filled, with a check mark.
    expect(screen.getByRole('button', { name: 'No' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'No' }).querySelector('svg')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Yes' })).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(screen.getByRole('button', { name: 'Not sure' }));
    expect(onChange).toHaveBeenCalledWith('notSure');
  });
});

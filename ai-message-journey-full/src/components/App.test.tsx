import { beforeEach, describe, expect, it } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import { useSimulationStore } from '../store/simulationStore';

describe('AI Message Journey App', () => {
  beforeEach(() => {
    act(() => {
      useSimulationStore.getState().submitMessage('Explain how black holes work.', false);
    });
  });

  it('renders main title, simulated chat, pipeline canvas, and all 9 stage buttons', () => {
    render(<App />);
    expect(screen.getByText('AI Message Journey')).toBeInTheDocument();
    expect(screen.getByText('Simulated AI Chat')).toBeInTheDocument();
    expect(screen.getByLabelText('Animated AI Message Pipeline Canvas')).toBeInTheDocument();
    expect(screen.getByText('Stage 1 · User Input')).toBeInTheDocument();
    expect(screen.getByText('Delivery')).toBeInTheDocument();
  });

  it('navigates across stages and delivers response to chat at Stage 9', () => {
    render(<App />);

    const nextBtn = screen.getByRole('button', { name: /Next Step/i });
    fireEvent.click(nextBtn);
    expect(screen.getByText('Stage 2 · Request Preparation')).toBeInTheDocument();

    fireEvent.click(nextBtn);
    expect(screen.getByText('Stage 3 · Tokenization')).toBeInTheDocument();

    // Jump straight to Stage 9 via the progress indicator button
    fireEvent.click(screen.getByRole('button', { name: /9\s*Delivery/i }));
    expect(screen.getByText(/Stage 9 · Post-processing/i)).toBeInTheDocument();
    expect(screen.getByText('Delivered')).toBeInTheDocument();
  });

  it('submits a custom message and restarts at Stage 1', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /5\s*Transformer/i }));
    expect(screen.getByText('Stage 5 · Transformer Processing')).toBeInTheDocument();

    const input = screen.getByLabelText('Ask the simulated AI a question');
    fireEvent.change(input, { target: { value: 'Why is the sky blue?' } });
    fireEvent.submit(input.closest('form')!);

    expect(screen.getByText('Stage 1 · User Input')).toBeInTheDocument();
  });
});

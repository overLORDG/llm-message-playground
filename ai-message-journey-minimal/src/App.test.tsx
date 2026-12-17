import { beforeEach, describe, expect, it } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { usePlaygroundStore } from './store/playgroundStore';

describe('AI Message Journey Minimal Playground', () => {
  beforeEach(() => {
    act(() => {
      usePlaygroundStore.setState({
        inputText: 'Explain how black holes work.',
        submittedMessage: 'Explain how black holes work.',
        currentStage: 1,
        cameraPhase: 'inside',
        pendingTargetStage: null,
        isPlaying: false,
        showMathModal: false,
      });
    });
  });

  it('renders minimal header, prompt panel, cosmic playground arena, and curiosity bite', () => {
    render(<App />);
    expect(screen.getByText('AI Message Journey')).toBeInTheDocument();
    expect(screen.getByText('Try a Prompt')).toBeInTheDocument();
    expect(screen.getByText('Interactive Playground Arena')).toBeInTheDocument();
    expect(screen.getByText(/Curiosity Bite:/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Interactive cosmic neural canvas')).toBeInTheDocument();
  });

  it('supports zooming out to panoramic map and diving into Stage 5 Attention Lens', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Zoom Out to Map/i }));
    expect(screen.getByText(/Panoramic Map/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Stage 5: Brain Connections/i }));
    expect(screen.getByText('Attention Lens')).toBeInTheDocument();
  });

  it('opens Secret Math modal on demand and cycles Creativity', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /See the Secret Math/i }));
    expect(screen.getByText(/Secret Math ·/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Close secret math/i }));
    const creativityBtn = screen.getByRole('button', { name: /Creativity:/i });
    fireEvent.click(creativityBtn);
    expect(screen.getByRole('button', { name: /Creativity:\s*wild/i })).toBeInTheDocument();

    const speedSlider = screen.getByLabelText('Speed');
    fireEvent.change(speedSlider, { target: { value: '2' } });
    expect(screen.getByText('2x')).toBeInTheDocument();
  });
});

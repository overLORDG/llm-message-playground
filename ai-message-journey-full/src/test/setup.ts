import '@testing-library/jest-dom';

// Minimal Canvas 2D mock for jsdom tests
const mockCanvasContext = {
  clearRect: () => {},
  save: () => {},
  restore: () => {},
  beginPath: () => {},
  moveTo: () => {},
  lineTo: () => {},
  quadraticCurveTo: () => {},
  bezierCurveTo: () => {},
  arc: () => {},
  fill: () => {},
  stroke: () => {},
  fillText: () => {},
  setTransform: () => {},
  setLineDash: () => {},
  createLinearGradient: () => ({
    addColorStop: () => {},
  }),
};

Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => mockCanvasContext,
});

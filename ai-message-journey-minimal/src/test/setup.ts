import '@testing-library/jest-dom';

const mockCtx = {
  clearRect: () => {},
  save: () => {},
  restore: () => {},
  beginPath: () => {},
  moveTo: () => {},
  lineTo: () => {},
  arc: () => {},
  fill: () => {},
  stroke: () => {},
  setTransform: () => {},
};

Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => mockCtx,
});

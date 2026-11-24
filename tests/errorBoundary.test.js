import { describe, it, expect, vi } from 'vitest';
import { ErrorBoundary } from '../src/components/common/ErrorBoundary';

describe('Error Boundary Class Behavior', () => {
  it('instantiates with default clean state', () => {
    const boundary = new ErrorBoundary({});
    expect(boundary.state.hasError).toBe(false);
    expect(boundary.state.error).toBeNull();
    expect(boundary.state.showDetails).toBe(false);
  });

  it('updates state upon receiving an error in getDerivedStateFromError', () => {
    const testError = new Error('Test crash in child component');
    const newState = ErrorBoundary.getDerivedStateFromError(testError);

    expect(newState.hasError).toBe(true);
    expect(newState.error).toBe(testError);
  });

  it('calls onError callback if provided in componentDidCatch', () => {
    const onErrorMock = vi.fn();
    const boundary = new ErrorBoundary({ onError: onErrorMock });
    boundary.setState = vi.fn();
    const testError = new Error('Async network boom');
    const errorInfo = { componentStack: 'at MovieCard' };

    boundary.componentDidCatch(testError, errorInfo);

    expect(onErrorMock).toHaveBeenCalledTimes(1);
    expect(onErrorMock).toHaveBeenCalledWith(testError, errorInfo);
  });
});

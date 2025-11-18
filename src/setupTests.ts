import '@testing-library/jest-dom';

// Suppress act warnings from third-party libraries (antd Menu, etc.)
// eslint-disable-next-line no-console
const originalError = console.error;
beforeAll(() => {
  // eslint-disable-next-line no-console
  console.error = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: An update to') &&
      args[0].includes('was not wrapped in act(...)')
    ) {
      // Filter out act warnings from antd Menu/rc-menu components
      const warningMessage = args[0];
      if (
        warningMessage.includes('ForwardRef') ||
        warningMessage.includes('rc-menu') ||
        (warningMessage.includes('Menu') && warningMessage.includes('antd'))
      ) {
        return;
      }
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  // eslint-disable-next-line no-console
  console.error = originalError;
});

global.fetch = jest.fn((args: any) =>
  Promise.resolve({
    ok: true,
    json: () => {},
    text: () => {},
    ...args,
  } as Response),
) as jest.Mock;

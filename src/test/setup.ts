import '@testing-library/jest-dom/vitest';

// Provide a stable localStorage implementation for jsdom tests.
class LocalStorageMock implements Storage {
  private store: Record<string, string> = {};
  length = 0;
  clear() {
    this.store = {};
    this.length = 0;
  }
  getItem(key: string): string | null {
    return Object.prototype.hasOwnProperty.call(this.store, key) ? this.store[key] : null;
  }
  key(index: number): string | null {
    const keys = Object.keys(this.store);
    return keys[index] ?? null;
  }
  removeItem(key: string) {
    delete this.store[key];
    this.length = Object.keys(this.store).length;
  }
  setItem(key: string, value: string) {
    this.store[key] = String(value);
    this.length = Object.keys(this.store).length;
  }
}

Object.defineProperty(window, 'localStorage', {
  value: new LocalStorageMock(),
  configurable: true,
});

// jsdom doesn't implement matchMedia.
if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    value: () => ({
      matches: false,
      media: '',
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

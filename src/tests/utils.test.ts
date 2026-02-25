import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  clr,
  parsePrice,
  parseQuantity,
  now,
  fmtField,
  parseId,
} from '../utils.js';

describe('Utils', () => {
  describe('clr', () => {
    it('should wrap text in ANSI color codes', () => {
      const result = clr('red', 'Error message');
      assert.ok(result.includes('Error message'));
      assert.match(result, /\x1b\[\d+m/); // ANSI escape sequence
    });

    it('should work with numbers', () => {
      const result = clr('green', 123);
      assert.ok(result.includes('123'));
    });

    it('should support all color names', () => {
      const colors: Array<
        | 'red'
        | 'green'
        | 'yellow'
        | 'cyan'
        | 'white'
        | 'gray'
        | 'bold'
        | 'dim'
        | 'reset'
      > = [
        'red',
        'green',
        'yellow',
        'cyan',
        'white',
        'gray',
        'bold',
        'dim',
        'reset',
      ];
      colors.forEach(color => {
        const result = clr(color, 'test');
        assert.ok(result !== undefined);
        assert.strictEqual(typeof result, 'string');
      });
    });
  });

  describe('parsePrice', () => {
    it('should parse valid prices', () => {
      assert.strictEqual(parsePrice('25.99'), 25.99);
      assert.strictEqual(parsePrice('10'), 10);
      assert.strictEqual(parsePrice('0'), 0);
      assert.strictEqual(parsePrice('100.50'), 100.5);
    });

    it('should round to 2 decimal places', () => {
      assert.strictEqual(parsePrice('25.999'), 26);
      assert.strictEqual(parsePrice('25.994'), 25.99);
    });

    it('should throw error for invalid prices', () => {
      assert.throws(() => parsePrice('invalid'), /Invalid price/);
      assert.throws(() => parsePrice('-10'), /Invalid price/);
      assert.throws(() => parsePrice('Infinity'), /Invalid price/);
      assert.throws(() => parsePrice(''), /Invalid price/);
    });
  });

  describe('parseQuantity', () => {
    it('should parse valid quantities', () => {
      assert.strictEqual(parseQuantity('50'), 50);
      assert.strictEqual(parseQuantity('0'), 0);
      assert.strictEqual(parseQuantity('100'), 100);
    });

    it('should throw error for non-integer values', () => {
      assert.throws(() => parseQuantity('5.5'), /Invalid quantity/);
      assert.throws(() => parseQuantity('invalid'), /Invalid quantity/);
    });

    it('should throw error for negative values', () => {
      assert.throws(() => parseQuantity('-10'), /Invalid quantity/);
    });
  });

  describe('now', () => {
    it('should return ISO 8601 timestamp', () => {
      const timestamp = now();
      assert.match(timestamp, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it('should return current time', () => {
      const before = Date.now();
      const timestamp = now();
      const after = Date.now();

      const timestampDate = new Date(timestamp).getTime();
      assert.ok(timestampDate >= before);
      assert.ok(timestampDate <= after);
    });
  });

  describe('fmtField', () => {
    it('should format price as USD', () => {
      assert.strictEqual(fmtField('price', 25.99), '$25.99');
      assert.strictEqual(fmtField('price', 10), '$10.00');
      assert.strictEqual(fmtField('price', 100.5), '$100.50');
    });

    it('should format dates', () => {
      const dateStr = '2024-01-15T10:30:00.000Z';
      assert.strictEqual(fmtField('createdAt', dateStr), '2024-01-15 10:30:00');
      assert.strictEqual(fmtField('updatedAt', dateStr), '2024-01-15 10:30:00');
    });

    it('should convert other values to string', () => {
      assert.strictEqual(fmtField('name', 'Test Product'), 'Test Product');
      assert.strictEqual(fmtField('quantity', 42), '42');
    });
  });

  describe('parseId', () => {
    it('should parse valid IDs', () => {
      assert.strictEqual(parseId('1'), 1);
      assert.strictEqual(parseId('100'), 100);
      assert.strictEqual(parseId('999'), 999);
    });

    it('should throw error for non-integer values', () => {
      assert.throws(() => parseId('1.5'), /Invalid ID/);
      assert.throws(() => parseId('invalid'), /Invalid ID/);
    });

    it('should throw error for zero or negative values', () => {
      assert.throws(() => parseId('0'), /Invalid ID/);
      assert.throws(() => parseId('-1'), /Invalid ID/);
    });
  });
});

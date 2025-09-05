import { Pipeline, pipe, and, andAnd, orOr, semicolon } from '../pipeline';
import { cmd } from '../commands';

describe('Pipeline', () => {
  describe('constructor and basic operations', () => {
    it('should create an empty pipeline', () => {
      const p = Pipeline.new();
      expect(p.toString()).toBe('');
    });

    it('should add a single command', () => {
      const p = Pipeline.new().add(cmd('echo', 'hello'));
      expect(p.toString()).toBe('echo hello');
    });

    it('should pipe commands', () => {
      const p = Pipeline.new()
        .add(cmd('echo', 'hello'))
        .pipe(cmd('grep', 'h'));
      expect(p.toString()).toBe('echo hello | grep h');
    });

    it('should chain multiple pipes', () => {
      const p = Pipeline.new()
        .add(cmd('echo', 'hello'))
        .pipe(cmd('grep', 'h'))
        .pipe(cmd('wc', '-l'));
      expect(p.toString()).toBe('echo hello | grep h | wc -l');
    });

    it('should use AND operator', () => {
      const p = Pipeline.new()
        .add(cmd('echo', 'hello'))
        .and(cmd('echo', 'world'));
      expect(p.toString()).toBe('echo hello & echo world');
    });

    it('should use AND_AND operator', () => {
      const p = Pipeline.new()
        .add(cmd('echo', 'hello'))
        .andAnd(cmd('echo', 'world'));
      expect(p.toString()).toBe('echo hello && echo world');
    });

    it('should use OR_OR operator', () => {
      const p = Pipeline.new()
        .add(cmd('echo', 'hello'))
        .orOr(cmd('echo', 'world'));
      expect(p.toString()).toBe('echo hello || echo world');
    });

    it('should use semicolon operator', () => {
      const p = Pipeline.new()
        .add(cmd('echo', 'hello'))
        .semicolon(cmd('echo', 'world'));
      expect(p.toString()).toBe('echo hello ; echo world');
    });
  });

  describe('functional API', () => {
    it('should create pipe pipeline', () => {
      const p = pipe(
        cmd('echo', 'hello'),
        cmd('grep', 'h'),
        cmd('wc', '-l')
      );
      expect(p.toString()).toBe('echo hello | grep h | wc -l');
    });

    it('should create and pipeline', () => {
      const p = and(
        cmd('echo', 'hello'),
        cmd('echo', 'world')
      );
      expect(p.toString()).toBe('echo hello & echo world');
    });

    it('should create andAnd pipeline', () => {
      const p = andAnd(
        cmd('echo', 'hello'),
        cmd('echo', 'world')
      );
      expect(p.toString()).toBe('echo hello && echo world');
    });

    it('should create orOr pipeline', () => {
      const p = orOr(
        cmd('echo', 'hello'),
        cmd('echo', 'world')
      );
      expect(p.toString()).toBe('echo hello || echo world');
    });

    it('should create semicolon pipeline', () => {
      const p = semicolon(
        cmd('echo', 'hello'),
        cmd('echo', 'world')
      );
      expect(p.toString()).toBe('echo hello ; echo world');
    });
  });

  describe('complex combinations', () => {
    it('should handle mixed operators', () => {
      const p = Pipeline.new()
        .add(cmd('echo', 'hello'))
        .pipe(cmd('grep', 'h'))
        .andAnd(cmd('echo', 'success'))
        .orOr(cmd('echo', 'failed'));
      expect(p.toString()).toBe('echo hello | grep h && echo success || echo failed');
    });

    it('should handle empty command list in functional API', () => {
      const p = pipe();
      expect(p.toString()).toBe('');
    });

    it('should handle single command in functional API', () => {
      const p = pipe(cmd('echo', 'hello'));
      expect(p.toString()).toBe('echo hello');
    });
  });
});

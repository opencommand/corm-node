import { pipe, and, andAnd, orOr, semicolon } from '../pipeline';
import { cmd } from '../commands';

describe('Operators', () => {
  describe('pipe operator', () => {
    it('should create a pipe between two commands', () => {
      const result = pipe(cmd('echo', 'hello'), cmd('grep', 'h'));
      expect(result.toString()).toBe('echo hello | grep h');
    });

    it('should handle multiple commands in pipe', () => {
      const result = pipe(
        cmd('echo', 'hello world'),
        cmd('grep', 'hello'),
        cmd('wc', '-l')
      );
      expect(result.toString()).toBe('echo hello world | grep hello | wc -l');
    });

    it('should handle empty command list', () => {
      const result = pipe();
      expect(result.toString()).toBe('');
    });

    it('should handle single command', () => {
      const result = pipe(cmd('ls'));
      expect(result.toString()).toBe('ls');
    });
  });

  describe('and operator', () => {
    it('should create background execution', () => {
      const result = and(cmd('echo', 'hello'), cmd('echo', 'world'));
      expect(result.toString()).toBe('echo hello & echo world');
    });

    it('should handle multiple commands', () => {
      const result = and(
        cmd('echo', 'task1'),
        cmd('echo', 'task2'),
        cmd('echo', 'task3')
      );
      expect(result.toString()).toBe('echo task1 & echo task2 & echo task3');
    });
  });

  describe('andAnd operator', () => {
    it('should create conditional execution', () => {
      const result = andAnd(cmd('echo', 'hello'), cmd('echo', 'world'));
      expect(result.toString()).toBe('echo hello && echo world');
    });

    it('should chain multiple conditions', () => {
      const result = andAnd(
        cmd('test', '-f', 'file.txt'),
        cmd('echo', 'file exists'),
        cmd('cat', 'file.txt')
      );
      expect(result.toString()).toBe('test -f file.txt && echo file exists && cat file.txt');
    });
  });

  describe('orOr operator', () => {
    it('should create fallback execution', () => {
      const result = orOr(cmd('echo', 'hello'), cmd('echo', 'fallback'));
      expect(result.toString()).toBe('echo hello || echo fallback');
    });

    it('should handle error scenarios', () => {
      const result = orOr(
        cmd('rm', 'nonexistent.txt'),
        cmd('echo', 'file not found')
      );
      expect(result.toString()).toBe('rm nonexistent.txt || echo file not found');
    });
  });

  describe('semicolon operator', () => {
    it('should create sequential execution', () => {
      const result = semicolon(cmd('echo', 'hello'), cmd('echo', 'world'));
      expect(result.toString()).toBe('echo hello ; echo world');
    });

    it('should handle command sequences', () => {
      const result = semicolon(
        cmd('cd', '/tmp'),
        cmd('ls', '-la'),
        cmd('pwd')
      );
      expect(result.toString()).toBe('cd /tmp ; ls -la ; pwd');
    });
  });

  describe('edge cases', () => {
    it('should handle commands with special characters', () => {
      const result = pipe(
        cmd('echo', 'hello "world"'),
        cmd('grep', 'hello')
      );
      expect(result.toString()).toBe('echo hello "world" | grep hello');
    });

    it('should handle empty arguments', () => {
      const result = pipe(cmd('echo'), cmd('cat'));
      expect(result.toString()).toBe('echo | cat');
    });

    it('should handle long command chains', () => {
      const result = pipe(
        cmd('find', '.', '-name', '*.txt'),
        cmd('grep', 'test'),
        cmd('sort'),
        cmd('uniq'),
        cmd('wc', '-l')
      );
      expect(result.toString()).toBe('find . -name *.txt | grep test | sort | uniq | wc -l');
    });
  });
});

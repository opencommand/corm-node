import { cmd, sudo, go } from '../commands';
import { BaseCommand } from '../command';

// Mock child_process for testing
jest.mock('child_process', () => ({
  spawn: jest.fn(),
}));

import { spawn } from 'child_process';

describe('Command Execution', () => {
  let mockSpawn: jest.MockedFunction<typeof spawn>;

  beforeEach(() => {
    mockSpawn = spawn as jest.MockedFunction<typeof spawn>;
    jest.clearAllMocks();
  });

  describe('BaseCommand.run()', () => {
    it('should execute command successfully', async () => {
      const mockChild = {
        on: jest.fn(),
        stdout: null,
        stderr: null,
      };
      mockSpawn.mockReturnValue(mockChild as any);

      const command = cmd('echo', 'hello');
      
      // Mock successful execution
      mockChild.on.mockImplementation((event, callback) => {
        if (event === 'close') {
          setTimeout(() => callback(0), 0);
        }
        return mockChild;
      });

      await expect(command.run()).resolves.toBeUndefined();
      expect(mockSpawn).toHaveBeenCalledWith('echo', ['hello'], { stdio: 'inherit' });
    });

    it('should reject on command failure', async () => {
      const mockChild = {
        on: jest.fn(),
        stdout: null,
        stderr: null,
      };
      mockSpawn.mockReturnValue(mockChild as any);

      const command = cmd('false');
      
      // Mock failed execution
      mockChild.on.mockImplementation((event, callback) => {
        if (event === 'close') {
          setTimeout(() => callback(1), 0);
        }
        return mockChild;
      });

      await expect(command.run()).rejects.toThrow('Command failed with exit code 1');
    });

    it('should reject on spawn error', async () => {
      const mockChild = {
        on: jest.fn(),
        stdout: null,
        stderr: null,
      };
      mockSpawn.mockReturnValue(mockChild as any);

      const command = cmd('nonexistent');
      const spawnError = new Error('spawn error');
      
      mockChild.on.mockImplementation((event, callback) => {
        if (event === 'error') {
          setTimeout(() => callback(spawnError), 0);
        }
        return mockChild;
      });

      await expect(command.run()).rejects.toThrow('spawn error');
    });
  });

  describe('BaseCommand.output()', () => {
    it('should capture command output', async () => {
      const mockStdout = {
        on: jest.fn(),
      };
      const mockStderr = {
        on: jest.fn(),
      };
      const mockChild = {
        on: jest.fn(),
        stdout: mockStdout,
        stderr: mockStderr,
      };
      mockSpawn.mockReturnValue(mockChild as any);

      const command = cmd('echo', 'hello');
      
      // Mock successful execution with output
      mockChild.on.mockImplementation((event, callback) => {
        if (event === 'close') {
          setTimeout(() => callback(0), 0);
        }
        return mockChild;
      });

      mockStdout.on.mockImplementation((event, callback) => {
        if (event === 'data') {
          setTimeout(() => callback(Buffer.from('hello\n')), 0);
        }
        return mockStdout;
      });

      mockStderr.on.mockImplementation((event, callback) => {
        return mockStderr;
      });

      const output = await command.output();
      expect(output).toBe('hello\n');
      expect(mockSpawn).toHaveBeenCalledWith('echo', ['hello'], { stdio: 'pipe' });
    });

    it('should reject on command failure with stderr', async () => {
      const mockStdout = {
        on: jest.fn(),
      };
      const mockStderr = {
        on: jest.fn(),
      };
      const mockChild = {
        on: jest.fn(),
        stdout: mockStdout,
        stderr: mockStderr,
      };
      mockSpawn.mockReturnValue(mockChild as any);

      const command = cmd('false');
      
      // Mock failed execution with stderr
      mockChild.on.mockImplementation((event, callback) => {
        if (event === 'close') {
          setTimeout(() => callback(1), 0);
        }
        return mockChild;
      });

      mockStdout.on.mockImplementation((event, callback) => {
        return mockStdout;
      });

      mockStderr.on.mockImplementation((event, callback) => {
        if (event === 'data') {
          setTimeout(() => callback(Buffer.from('command failed\n')), 0);
        }
        return mockStderr;
      });

      await expect(command.output()).rejects.toThrow('Command failed with exit code 1: command failed\n');
    });
  });

  describe('Command string parsing', () => {
    it('should handle commands with spaces in arguments', () => {
      const command = cmd('echo', 'hello world', 'with spaces');
      expect(command.toString()).toBe('echo hello world with spaces');
    });

    it('should handle complex sudo commands', () => {
      const command = sudo(cmd('echo', 'hello')).shell().interactive();
      expect(command.toString()).toBe('sudo -i -s echo hello');
    });

    it('should handle go test commands with flags', () => {
      const command = go().test('./...').coverprofile('coverage.out').covermode('atomic');
      expect(command.toString()).toBe('go test -coverprofile=coverage.out -covermode=atomic ./...');
    });
  });

  describe('Error handling edge cases', () => {
    it('should handle empty command', () => {
      const command = cmd('');
      expect(command.toString()).toBe('');
    });

    it('should handle command with no arguments', () => {
      const command = cmd('ls');
      expect(command.toString()).toBe('ls');
    });

    it('should handle special characters in command', () => {
      const command = cmd('echo', 'hello "world"', 'with $variables');
      expect(command.toString()).toBe('echo hello "world" with $variables');
    });
  });
});

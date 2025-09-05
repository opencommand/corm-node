import { spawn } from 'child_process';

/**
 * Interface for command objects that can be executed
 */
export interface Command {
  /**
   * Returns the name of the command
   */
  name(): string;

  /**
   * Returns the string representation of the command
   */
  toString(): string;

  /**
   * Executes the command and returns a promise that resolves when complete
   */
  run(): Promise<void>;

  /**
   * Executes the command and returns the output as a string
   */
  output(): Promise<string>;
}

/**
 * Base implementation of the Command interface
 */
export abstract class BaseCommand implements Command {
  abstract name(): string;
  abstract toString(): string;

  /**
   * Executes the command using Node.js child_process.spawn
   */
  async run(): Promise<void> {
    return new Promise((resolve, reject) => {
      const [cmd, ...args] = this.toString().split(' ');
      const child = spawn(cmd, args, { stdio: 'inherit' });
      
      child.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Command failed with exit code ${code}`));
        }
      });
      
      child.on('error', (err) => {
        reject(err);
      });
    });
  }

  /**
   * Executes the command and captures its output
   */
  async output(): Promise<string> {
    return new Promise((resolve, reject) => {
      const [cmd, ...args] = this.toString().split(' ');
      const child = spawn(cmd, args, { stdio: 'pipe' });
      
      let stdout = '';
      let stderr = '';
      
      child.stdout?.on('data', (data) => {
        stdout += data.toString();
      });
      
      child.stderr?.on('data', (data) => {
        stderr += data.toString();
      });
      
      child.on('close', (code) => {
        if (code === 0) {
          resolve(stdout);
        } else {
          reject(new Error(`Command failed with exit code ${code}: ${stderr}`));
        }
      });
      
      child.on('error', (err) => {
        reject(err);
      });
    });
  }
}

import { Command } from './command';
import { Operator, OPERATOR_STRINGS } from './operators';

/**
 * Pipeline class for chaining commands with operators
 */
export class Pipeline {
  private commands: Command[] = [];
  private operators: Operator[] = [];

  constructor() {
    this.commands = [];
    this.operators = [];
  }

  /**
   * Creates a new pipeline instance
   */
  static new(): Pipeline {
    return new Pipeline();
  }

  /**
   * Adds a command to the pipeline
   */
  add(cmd: Command): Pipeline {
    this.commands.push(cmd);
    return this;
  }

  /**
   * Pipes the output of the previous command to the next command
   */
  pipe(cmd: Command): Pipeline {
    if (this.commands.length > 0) {
      this.operators.push(Operator.PIPE);
    }
    this.commands.push(cmd);
    return this;
  }

  /**
   * Runs the command in the background (parallel execution)
   */
  and(cmd: Command): Pipeline {
    if (this.commands.length > 0) {
      this.operators.push(Operator.AND);
    }
    this.commands.push(cmd);
    return this;
  }

  /**
   * Runs the command only if the previous command succeeded
   */
  andAnd(cmd: Command): Pipeline {
    if (this.commands.length > 0) {
      this.operators.push(Operator.AND_AND);
    }
    this.commands.push(cmd);
    return this;
  }

  /**
   * Runs the command only if the previous command failed
   */
  orOr(cmd: Command): Pipeline {
    if (this.commands.length > 0) {
      this.operators.push(Operator.OR_OR);
    }
    this.commands.push(cmd);
    return this;
  }

  /**
   * Runs the command sequentially (regardless of previous command result)
   */
  semicolon(cmd: Command): Pipeline {
    if (this.commands.length > 0) {
      this.operators.push(Operator.SEMICOLON);
    }
    this.commands.push(cmd);
    return this;
  }

  /**
   * Returns the string representation of the pipeline
   */
  toString(): string {
    if (this.commands.length === 0) {
      return '';
    }
    if (this.commands.length === 1) {
      return this.commands[0].toString();
    }

    const parts: string[] = [this.commands[0].toString()];

    for (let i = 0; i < this.operators.length; i++) {
      parts.push(OPERATOR_STRINGS[this.operators[i]]);
      parts.push(this.commands[i + 1].toString());
    }

    return parts.join(' ');
  }

  /**
   * Executes the pipeline
   */
  async run(): Promise<void> {
    // For now, we'll execute the commands sequentially
    // In a real implementation, you might want to handle different operators differently
    for (const cmd of this.commands) {
      await cmd.run();
    }
  }

  /**
   * Executes the pipeline and returns the output of the last command
   */
  async output(): Promise<string> {
    if (this.commands.length === 0) {
      return '';
    }
    if (this.commands.length === 1) {
      return await this.commands[0].output();
    }

    // For pipelines, we'll execute all commands and return the output of the last one
    // In a real implementation, you might want to handle piping properly
    for (let i = 0; i < this.commands.length - 1; i++) {
      await this.commands[i].run();
    }
    return await this.commands[this.commands.length - 1].output();
  }
}

/**
 * Creates a pipeline with piped commands
 */
export function pipe(...cmds: Command[]): Pipeline {
  const p = Pipeline.new();
  for (const cmd of cmds) {
    p.pipe(cmd);
  }
  return p;
}

/**
 * Creates a pipeline with parallel commands
 */
export function and(...cmds: Command[]): Pipeline {
  const p = Pipeline.new();
  for (const cmd of cmds) {
    p.and(cmd);
  }
  return p;
}

/**
 * Creates a pipeline with sequential commands (&&)
 */
export function andAnd(...cmds: Command[]): Pipeline {
  const p = Pipeline.new();
  for (const cmd of cmds) {
    p.andAnd(cmd);
  }
  return p;
}

/**
 * Creates a pipeline with fallback commands (||)
 */
export function orOr(...cmds: Command[]): Pipeline {
  const p = Pipeline.new();
  for (const cmd of cmds) {
    p.orOr(cmd);
  }
  return p;
}

/**
 * Creates a pipeline with sequential commands (;)
 */
export function semicolon(...cmds: Command[]): Pipeline {
  const p = Pipeline.new();
  for (const cmd of cmds) {
    p.semicolon(cmd);
  }
  return p;
}

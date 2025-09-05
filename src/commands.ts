import { BaseCommand, Command } from './command';

/**
 * Sudo command implementation
 */
export class SudoCommand extends BaseCommand {
  private optI: boolean = false;
  private optS: boolean = false;
  private cmd: Command;

  constructor(cmd: Command) {
    super();
    this.cmd = cmd;
  }

  name(): string {
    return 'sudo';
  }

  /**
   * Sets the -s flag (shell mode)
   */
  shell(): SudoCommand {
    this.optS = true;
    return this;
  }

  /**
   * Sets the -i flag (interactive mode)
   */
  interactive(): SudoCommand {
    this.optI = true;
    return this;
  }

  toString(): string {
    const args: string[] = [];
    if (this.optI) {
      args.push('-i');
    }
    if (this.optS) {
      args.push('-s');
    }
    const sudoArgs = args.length > 0 ? ` ${args.join(' ')}` : '';
    return `${this.name()}${sudoArgs} ${this.cmd.toString()}`;
  }
}

/**
 * Creates a sudo command
 */
export function sudo(cmd: Command): SudoCommand {
  return new SudoCommand(cmd);
}

/**
 * Go command implementation
 */
export class GoCommand extends BaseCommand {
  name(): string {
    return 'go';
  }

  toString(): string {
    return this.name();
  }

  /**
   * Creates a go test command
   */
  test(pkg: string): GoTestCommand {
    return new GoTestCommand(pkg);
  }
}

/**
 * Creates a go command
 */
export function go(): GoCommand {
  return new GoCommand();
}

/**
 * Go test command implementation
 */
export class GoTestCommand extends BaseCommand {
  private pkg: string;
  private _coverprofile?: string;
  private _covermode?: string;
  private _coverpkg?: string;

  constructor(pkg: string) {
    super();
    this.pkg = pkg;
  }

  public name(): string {
    return 'go test';
  }

  public toString(): string {
    const args: string[] = [];
    if (this._coverprofile) {
      args.push(`-coverprofile=${this._coverprofile}`);
    }
    if (this._covermode) {
      args.push(`-covermode=${this._covermode}`);
    }
    if (this._coverpkg) {
      args.push(`-coverpkg=${this._coverpkg}`);
    }
    const argsStr = args.length > 0 ? ` ${args.join(' ')}` : '';
    return `${this.name()}${argsStr} ${this.pkg}`;
  }

  /**
   * Sets the coverprofile flag
   */
  public coverprofile(profile: string): GoTestCommand {
    this._coverprofile = profile;
    return this;
  }

  /**
   * Sets the covermode flag
   */
  public covermode(mode: string): GoTestCommand {
    this._covermode = mode;
    return this;
  }

  /**
   * Sets the coverpkg flag
   */
  public coverpkg(pkg: string): GoTestCommand {
    this._coverpkg = pkg;
    return this;
  }
}

/**
 * Simple command implementation for basic shell commands
 */
export class SimpleCommand extends BaseCommand {
  private command: string;
  private args: string[];

  constructor(command: string, ...args: string[]) {
    super();
    this.command = command;
    this.args = args;
  }

  name(): string {
    return this.command;
  }

  toString(): string {
    return [this.command, ...this.args].join(' ');
  }
}

/**
 * Creates a simple command
 */
export function cmd(command: string, ...args: string[]): SimpleCommand {
  return new SimpleCommand(command, ...args);
}
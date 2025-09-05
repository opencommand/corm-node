import { sudo, go, cmd } from '../commands';
import { Pipeline } from '../pipeline';

describe('Commands', () => {
  describe('SimpleCommand', () => {
    it('should create a simple command', () => {
      const c = cmd('echo', 'hello', 'world');
      expect(c.name()).toBe('echo');
      expect(c.toString()).toBe('echo hello world');
    });

    it('should create a command without arguments', () => {
      const c = cmd('ls');
      expect(c.name()).toBe('ls');
      expect(c.toString()).toBe('ls');
    });
  });

  describe('SudoCommand', () => {
    it('should create a basic sudo command', () => {
      const c = sudo(cmd('echo', 'hello'));
      expect(c.name()).toBe('sudo');
      expect(c.toString()).toBe('sudo echo hello');
    });

    it('should add shell flag', () => {
      const c = sudo(cmd('echo', 'hello')).shell();
      expect(c.toString()).toBe('sudo -s echo hello');
    });

    it('should add interactive flag', () => {
      const c = sudo(cmd('echo', 'hello')).interactive();
      expect(c.toString()).toBe('sudo -i echo hello');
    });

    it('should add both flags', () => {
      const c = sudo(cmd('echo', 'hello')).shell().interactive();
      expect(c.toString()).toBe('sudo -i -s echo hello');
    });

    it('should chain method calls', () => {
      const c = sudo(cmd('echo', 'hello')).interactive().shell();
      expect(c.toString()).toBe('sudo -i -s echo hello');
    });
  });

  describe('GoCommand', () => {
    it('should create a go command', () => {
      const c = go();
      expect(c.name()).toBe('go');
      expect(c.toString()).toBe('go');
    });

    it('should create a go test command', () => {
      const c = go().test('./...');
      expect(c.name()).toBe('go test');
      expect(c.toString()).toBe('go test ./...');
    });
  });

  describe('GoTestCommand', () => {
    it('should create a basic go test command', () => {
      const c = go().test('./...');
      expect(c.name()).toBe('go test');
      expect(c.toString()).toBe('go test ./...');
    });

    it('should add coverprofile flag', () => {
      const c = go().test('./...').coverprofile('coverage.out');
      expect(c.toString()).toBe('go test -coverprofile=coverage.out ./...');
    });

    it('should add covermode flag', () => {
      const c = go().test('./...').covermode('atomic');
      expect(c.toString()).toBe('go test -covermode=atomic ./...');
    });

    it('should add coverpkg flag', () => {
      const c = go().test('./...').coverpkg('./...');
      expect(c.toString()).toBe('go test -coverpkg=./... ./...');
    });

    it('should chain multiple flags', () => {
      const c = go()
        .test('./...')
        .coverprofile('coverage.out')
        .covermode('atomic')
        .coverpkg('./...');
      expect(c.toString()).toBe('go test -coverprofile=coverage.out -covermode=atomic -coverpkg=./... ./...');
    });
  });

  describe('Complex command combinations', () => {
    it('should create complex sudo go test command', () => {
      const c = sudo(
        go()
          .test('./...')
          .coverprofile('coverage.out')
          .covermode('atomic')
      ).shell().interactive();
      
      expect(c.toString()).toBe('sudo -i -s go test -coverprofile=coverage.out -covermode=atomic ./...');
    });

    it('should work with pipeline', () => {
      const cmd1 = sudo(go().test('./...').coverprofile('coverage.out').covermode('atomic')).shell().interactive();
      const cmd2 = sudo(go().test('./...').coverprofile('coverage.out').covermode('atomic'));
      const cmd3 = go().test('./...');

      const pipeline = Pipeline.new()
        .add(cmd1)
        .pipe(cmd2)
        .and(cmd3);

      expect(pipeline.toString()).toBe(
        'sudo -i -s go test -coverprofile=coverage.out -covermode=atomic ./... | sudo go test -coverprofile=coverage.out -covermode=atomic ./... & go test ./...'
      );
    });
  });
});

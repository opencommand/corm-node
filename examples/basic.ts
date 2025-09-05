import { Pipeline, pipe, cmd, go, sudo } from '../src';

// Example 1: Basic pipeline with builder pattern
console.log('=== Example 1: Builder Pattern ===');
const pipeline1 = Pipeline.new()
  .add(cmd('echo', 'hello'))
  .pipe(cmd('grep', 'h'))
  .andAnd(cmd('echo', 'success'));

console.log('Pipeline:', pipeline1.toString());
// Output: echo hello | grep h && echo success

// Example 2: Functional pattern
console.log('\n=== Example 2: Functional Pattern ===');
const pipeline2 = pipe(
  cmd('echo', 'hello'),
  cmd('grep', 'h'),
  cmd('wc', '-l')
);

console.log('Pipeline:', pipeline2.toString());
// Output: echo hello | grep h | wc -l

// Example 3: Go test command
console.log('\n=== Example 3: Go Test Command ===');
const goTestCmd = go()
  .test('./...')
  .coverprofile('coverage.out')
  .covermode('atomic');

console.log('Go test command:', goTestCmd.toString());
// Output: go test -coverprofile=coverage.out -covermode=atomic ./...

// Example 4: Sudo command
console.log('\n=== Example 4: Sudo Command ===');
const sudoCmd = sudo(cmd('echo', 'hello'))
  .shell()
  .interactive();

console.log('Sudo command:', sudoCmd.toString());
// Output: sudo -i -s echo hello

// Example 5: Complex pipeline (similar to Go test)
console.log('\n=== Example 5: Complex Pipeline ===');
const cmd1 = sudo(go().test('./...').covermode('atomic').coverprofile('coverage.out')).shell().interactive();
const cmd2 = sudo(go().test('./...').covermode('atomic').coverprofile('coverage.out'));
const cmd3 = go().test('./...');

const complexPipeline = Pipeline.new()
  .add(cmd1)
  .pipe(cmd2)
  .and(cmd3);

console.log('Complex pipeline:', complexPipeline.toString());
// Output: sudo -i -s go test -covermode=atomic -coverprofile=coverage.out ./... | sudo go test -covermode=atomic -coverprofile=coverage.out ./... & go test ./...

// Example 6: Different operators
console.log('\n=== Example 6: Different Operators ===');
const mixedPipeline = Pipeline.new()
  .add(cmd('echo', 'start'))
  .pipe(cmd('grep', 's'))
  .andAnd(cmd('echo', 'success'))
  .orOr(cmd('echo', 'failed'))
  .semicolon(cmd('echo', 'always'));

console.log('Mixed operators:', mixedPipeline.toString());
// Output: echo start | grep s && echo success || echo failed ; echo always

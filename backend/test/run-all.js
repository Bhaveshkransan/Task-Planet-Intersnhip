import { spawn } from 'child_process';

const tests = ['test/auth.test.js', 'test/posts.test.js'];

async function runTest(file) {
  return new Promise((resolve, reject) => {
    const p = spawn('node', [file], { stdio: 'inherit', shell: true });
    p.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Test ${file} failed with code ${code}`));
    });
  });
}

async function main() {
  console.log('🚀 Running Complete Backend Test Suite...\n');
  for (const test of tests) {
    await runTest(test);
  }
  console.log('🌟 ALL BACKEND TEST SUITES COMPLETED SUCCESSFULLY! 🌟\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import { spawn } from 'child_process';
import http from 'http';

const child = spawn('npx', ['tsx', 'server.ts'], {
  env: { ...process.env, PORT: '3008' }
});

child.stdout.on('data', (data) => {
  console.log(`stdout: ${data}`);
  if (data.toString().includes('Server running')) {
    const endpoints = ['/api/users', '/api/sessions', '/api/deposit-requests', '/api/withdrawal-requests', '/api/audit-logs'];
    let count = 0;
    endpoints.forEach(ep => {
      http.get(`http://localhost:3008${ep}`, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          console.log(`Response for ${ep}: ${res.statusCode} ${data.substring(0, 50)}`);
          count++;
          if (count === endpoints.length) {
            child.kill();
            process.exit(0);
          }
        });
      }).on('error', (err) => {
        console.error(`Request error for ${ep}: ${err.message}`);
        child.kill();
        process.exit(1);
      });
    });
  }
});

child.stderr.on('data', (data) => {
  console.error(`stderr: ${data}`);
});

child.on('close', (code) => {
  console.log(`child process exited with code ${code}`);
});

setTimeout(() => {
  child.kill();
  process.exit(0);
}, 10000);

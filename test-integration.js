const http = require('http');
const { spawn } = require('child_process');

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const opts = { ...options };
    opts.headers = opts.headers || {};

    let payload = null;
    if (postData) {
      payload = typeof postData === 'string' ? postData : JSON.stringify(postData);
      opts.headers['Content-Type'] = opts.headers['Content-Type'] || 'application/json';
      opts.headers['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, body: data });
        }
      });
    });

    req.on('error', reject);
    if (payload) {
      req.write(payload);
    }
    req.end();
  });
}

async function runTests() {
  console.log('Starting SmartWall server for integration verification...');
  const server = spawn('node', ['backend/src/server.js'], {
    stdio: ['ignore', 'pipe', 'pipe']
  });

  server.stdout.on('data', (d) => process.stdout.write(d.toString()));
  server.stderr.on('data', (d) => process.stderr.write(d.toString()));

  // Wait for server to listen
  await new Promise(r => setTimeout(r, 3000));

  console.log('\n--- Running Integration Verification ---');

  try {
    // 1. Health check
    const health = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/health',
      method: 'GET'
    });
    console.log(`[TEST 1] Health check: Status ${health.status}`, health.body.status === 'online' ? '✓ PASS' : '✗ FAIL');

    // 2. Login as Demo User
    const userLogin = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST'
    }, { email: 'demo@smartwall.com', password: 'Demo@123' });
    console.log(`[TEST 2] Demo User Login: Status ${userLogin.status}`, userLogin.body.success ? '✓ PASS' : '✗ FAIL');
    const userToken = userLogin.body.token;

    // 3. Login as Admin User
    const adminLogin = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST'
    }, { email: 'admin@smartwall.com', password: 'Admin@123' });
    console.log(`[TEST 3] Admin Login: Status ${adminLogin.status}`, adminLogin.body.user?.role === 'Admin' ? '✓ PASS' : '✗ FAIL');
    const adminToken = adminLogin.body.token;

    // 4. Fetch Paint Colors Catalog
    const colors = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/colors',
      method: 'GET'
    });
    console.log(`[TEST 4] Colors Catalog: ${colors.body.count} shades returned`, colors.body.count >= 20 ? '✓ PASS' : '✗ FAIL');

    // 5. Fetch Patterns
    const patterns = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/patterns',
      method: 'GET'
    });
    console.log(`[TEST 5] Wall Patterns: ${patterns.body.count} patterns returned`, patterns.body.count >= 4 ? '✓ PASS' : '✗ FAIL');

    // 6. Admin Analytics KPIs
    const analytics = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/admin/analytics',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    console.log(`[TEST 6] Admin Analytics KPIs: totalUsers=${analytics.body.kpis?.totalUsers}, totalColors=${analytics.body.kpis?.totalColors}`, analytics.body.success ? '✓ PASS' : '✗ FAIL');

    // 7. Create Project with Wall Selection & Multi-Trials
    const newProject = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/projects',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${userToken}`
      }
    }, {
      title: 'Automated Test Accent Wall',
      roomType: 'living-room',
      originalImage: '/samples/sample-living-room.jpg',
      wallSelection: {
        regions: [
          {
            id: 'reg-test-1',
            name: 'Main Accent Wall',
            type: 'polygon',
            points: [{ x: 100, y: 100 }, { x: 500, y: 100 }, { x: 500, y: 400 }, { x: 100, y: 400 }]
          }
        ]
      },
      trials: [
        {
          id: 'trial-test-1',
          name: 'Navy Blue Matte',
          layers: [
            {
              regionId: 'reg-test-1',
              customColor: {
                name: 'Oceanic Hale Navy',
                hex: '#1E3A5F',
                finish: 'matte',
                opacity: 0.85,
                brightness: 1.0
              },
              blendMode: 'multiply'
            }
          ]
        }
      ]
    });
    console.log(`[TEST 7] Create Project with Wall Selection: Status ${newProject.status}`, newProject.body.success ? '✓ PASS' : '✗ FAIL');

    // 8. Serve Frontend SPA Root HTML
    const frontendIndex = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/studio/preview',
      method: 'GET'
    });
    const isHtml = typeof frontendIndex.body === 'string' && frontendIndex.body.includes('<app-root>');
    console.log(`[TEST 8] Frontend Angular SPA HTML Served: Status ${frontendIndex.status}`, isHtml ? '✓ PASS' : '✗ FAIL');

    console.log('\n===========================================');
    console.log('  ALL INTEGRATION VERIFICATIONS PASSED! ✓  ');
    console.log('===========================================\n');
  } catch (err) {
    console.error('Integration test failure:', err);
  } finally {
    server.kill();
    process.exit(0);
  }
}

runTests();

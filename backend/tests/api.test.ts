import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sankaratv-test-'));
process.env.DATABASE_PATH = path.join(tempDir, 'test.sqlite');
process.env.NODE_ENV = 'test';

const { initDatabase, closeDatabase } = await import('../src/db/database.js');
const { createApp } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');

let baseUrl = '';
let server: ReturnType<ReturnType<typeof createApp>['listen']>;

before(async () => {
  initDatabase();
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  closeDatabase();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

describe('Sri Sankara TV Backend API', () => {
  it('returns readiness and seeded 6 volumes in catalog', async () => {
    const readyRes = await fetch(`${baseUrl}/health/ready`);
    assert.equal(readyRes.status, 200);

    const catRes = await fetch(`${baseUrl}/api/catalog`);
    assert.equal(catRes.status, 200);
    const catBody = (await catRes.json()) as {
      volumes: Array<{ volumeNumber: number; isLatestRelease: boolean }>;
      settings: { bundlePrice: number };
    };
    assert.equal(catBody.volumes.length, 6);
    assert.equal(catBody.volumes[5]?.isLatestRelease, true);
    assert.equal(catBody.settings.bundlePrice, env.BUNDLE_PRICE);
  });

  it('creates an order with server-side pricing and enforces Idempotency-Key', async () => {
    const idempotencyKey = 'test-key-001';
    const payload = {
      customerName: 'Lohit Kumar',
      customerPhone: '9840012345',
      shippingAddress: '12 Temple Street, Mylapore',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600004',
      paymentMethod: 'cod',
      items: [
        { itemType: 'volume', volumeId: 6, quantity: 2 },
        { itemType: 'bundle', volumeId: null, quantity: 1 }
      ]
    };

    const res1 = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey
      },
      body: JSON.stringify(payload)
    });
    assert.equal(res1.status, 201);
    const body1 = (await res1.json()) as {
      order: { orderCode: string; grandTotal: number };
    };
    assert.equal(body1.order.grandTotal, 2900);

    const res2 = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey
      },
      body: JSON.stringify(payload)
    });
    assert.equal(res2.status, 200);
    const body2 = (await res2.json()) as {
      order: { orderCode: string };
    };
    assert.equal(body2.order.orderCode, body1.order.orderCode);

    const resConflict = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey
      },
      body: JSON.stringify({ ...payload, city: 'Madurai' })
    });
    assert.equal(resConflict.status, 409);
  });

  it('authenticates admin via env credentials and updates order status', async () => {
    const unauthRes = await fetch(`${baseUrl}/api/admin/orders`);
    assert.equal(unauthRes.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: env.ADMIN_EMAIL,
        password: env.ADMIN_PASSWORD
      })
    });
    assert.equal(loginRes.status, 200);
    const loginBody = (await loginRes.json()) as { token: string };
    assert.ok(loginBody.token);

    const ordersRes = await fetch(`${baseUrl}/api/admin/orders`, {
      headers: { Authorization: `Bearer ${loginBody.token}` }
    });
    assert.equal(ordersRes.status, 200);
    const ordersBody = (await ordersRes.json()) as {
      orders: Array<{ id: number; status: string }>;
    };
    assert.ok(ordersBody.orders.length >= 1);

    const firstId = ordersBody.orders[0]!.id;
    const patchRes = await fetch(`${baseUrl}/api/admin/orders/${firstId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${loginBody.token}`
      },
      body: JSON.stringify({ status: 'confirmed' })
    });
    assert.equal(patchRes.status, 200);
    const patchBody = (await patchRes.json()) as {
      order: { status: string };
    };
    assert.equal(patchBody.order.status, 'confirmed');
  });
});

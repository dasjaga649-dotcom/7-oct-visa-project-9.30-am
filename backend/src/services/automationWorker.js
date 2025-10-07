require('dotenv').config();
const { Worker } = require('bullmq');
const IORedis = require('ioredis');
const { chromium } = require('playwright');
const { Application } = require('../models');

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379');

const worker = new Worker('automation', async job => {
  if (job.name !== 'runAutomation') return;
  const { appId, portalUrl } = job.data;
  console.log('Processing automation for', appId, portalUrl);
  const app = await Application.findByPk(appId, { include: [] });
  if (!app) throw new Error('Application missing');

  // Basic pattern: navigate -> fill -> upload -> submit.
  // Real implementation must adapt to the specific portal.
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto(portalUrl, { waitUntil: 'networkidle' });

    // Example selectors: NOTE: must be customized per portal.
    // Fill passport
    if (app.data.passportNumber) {
      await page.fill('input[name="passportNumber"]', app.data.passportNumber);
    }
    if (app.data.fullName) {
      await page.fill('input[name="fullName"]', app.data.fullName);
    }
    // Upload files (if we had S3 pre-signed URLs, we'd download and then upload to the portal).
    // Submit:
    // await page.click('button[type="submit"]');

    // mark app as submitted (placeholder)
    app.status = 'submitted';
    app.externalId = `auto-${Date.now()}`;
    await app.save();

    await browser.close();
    return { status: 'done' };
  } catch (err) {
    await browser.close();
    console.error(err);
    throw err;
  }
}, { connection });

worker.on('failed', (job, err) => {
  console.error('Job failed', job.id, err);
});

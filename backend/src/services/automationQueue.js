const { Queue } = require('bullmq');
const IORedis = require('ioredis');
const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379');
const automationQueue = new Queue('automation', { connection });

async function addToAutomationQueue(payload) {
  await automationQueue.add('runAutomation', payload, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } });
}

module.exports = { addToAutomationQueue };

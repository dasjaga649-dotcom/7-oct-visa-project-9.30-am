const express = require('express');
const router = express.Router();
const { Application, VisaRule, User } = require('../models');
const { addToAutomationQueue } = require('../services/automationQueue');

/**
 * start_visa_application(user_id, target_country, visa_type)
 * Creates application and returns app record
 */
router.post('/start', async (req, res) => {
  const { userId, targetCountry, visaType } = req.body;
  if (!userId || !targetCountry || !visaType) return res.status(400).json({ message: 'Missing fields' });
  const app = await Application.create({ userId, targetCountry, visaType });
  // optionally fetch visa rule and attach
  const rule = await VisaRule.findOne({ where: { country: targetCountry, visaType } });
  res.json({ application: app, rule });
});

/**
 * save_application_detail(app_id, field_name, field_value)
 */
router.post('/save', async (req, res) => {
  const { appId, fieldName, fieldValue } = req.body;
  const app = await Application.findByPk(appId);
  if (!app) return res.status(404).json({ message: 'Application not found' });
  const data = app.data || {};
  data[fieldName] = fieldValue;
  app.data = data;
  await app.save();

  // After saving, compute missing fields and respond
  const rule = await VisaRule.findOne({ where: { country: app.targetCountry, visaType: app.visaType } });
  // simple missing fields: keys in rule.requirementSchema that are not in data
  const requirements = rule?.requirementSchema || {};
  const missing = Object.keys(requirements).filter(k => data[k] === undefined);
  res.json({ application: app, missingFields: missing });
});

/**
 * get_missing_fields(app_id)
 */
router.get('/:appId/missing', async (req, res) => {
  const app = await Application.findByPk(req.params.appId);
  if (!app) return res.status(404).json({ message: 'Application not found' });
  const rule = await VisaRule.findOne({ where: { country: app.targetCountry, visaType: app.visaType } });
  const requirements = rule?.requirementSchema || {};
  const data = app.data || {};
  const missing = Object.keys(requirements).filter(k => data[k] === undefined);
  res.json({ missingFields: missing });
});

/**
 * submit (attempt automatic submission)
 * If visa rule has online portal, enqueue automation job
 */
router.post('/:appId/submit', async (req, res) => {
  const app = await Application.findByPk(req.params.appId);
  if (!app) return res.status(404).json({ message: 'Application not found' });
  const rule = await VisaRule.findOne({ where: { country: app.targetCountry, visaType: app.visaType } });

  if (rule && rule.hasOnlinePortal && rule.portalUrl) {
    // enqueue automation job
    await addToAutomationQueue({ appId: app.id, portalUrl: rule.portalUrl });
    app.status = 'submitted_pending';
    await app.save();
    return res.json({ message: 'Application enqueued for automation', appId: app.id });
  } else {
    // offline flow
    app.status = 'requires_manual';
    await app.save();
    return res.json({ message: 'No online portal; see manual instructions', instructions: rule?.requirementSchema || {} });
  }
});

module.exports = router;

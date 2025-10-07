require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { sequelize } = require('./models');
const profileRoutes = require('./routes/profile');
const appRoutes = require('./routes/application');
const nlpRoutes = require('./routes/nlp');

const app = express();
app.use(bodyParser.json());

app.use('/api/profile', profileRoutes);
app.use('/api/application', appRoutes);
app.use('/api/nlp', nlpRoutes);

const PORT = process.env.PORT || 4000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('DB connected');
    await sequelize.sync(); // in prod use migrations instead
    app.listen(PORT, () => console.log(`Server started on ${PORT}`));
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

start();

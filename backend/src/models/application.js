const { DataTypes } = require('sequelize');
module.exports = (sequelize) => {
  const Application = sequelize.define('Application', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    targetCountry: { type: DataTypes.STRING, allowNull: false },
    visaType: { type: DataTypes.STRING, allowNull: false },
    status: { type: DataTypes.STRING, defaultValue: 'draft' },
    data: { type: DataTypes.JSONB, defaultValue: {} },
    externalId: { type: DataTypes.STRING } // id from external portal if submitted
  });
  return Application;
};

const { DataTypes } = require('sequelize');
module.exports = (sequelize) => {
  const VisaRule = sequelize.define('VisaRule', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    country: { type: DataTypes.STRING, allowNull: false },
    visaType: { type: DataTypes.STRING, allowNull: false },
    hasOnlinePortal: { type: DataTypes.BOOLEAN, defaultValue: false },
    portalUrl: { type: DataTypes.TEXT },
    requirementSchema: { type: DataTypes.JSONB, defaultValue: {} }
  });
  return VisaRule;
};

const { DataTypes } = require('sequelize');
module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, unique: true },
    nationality: { type: DataTypes.STRING },
    passportNumber: { type: DataTypes.STRING },
    passportExpiry: { type: DataTypes.DATE }
  });
  return User;
};

import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";
import User from "./User.js";
import Service from "./Service.js";

const Appointment = sequelize.define(
  "Appointment",
  {
    appointmentId:{
      type:DataTypes.INTEGER,
      primaryKey:true,
      autoIncrement:true,
    },
    apptDate:{
      type:DataTypes.DATEONLY,
      allowNull:false,
    },
    startTime:{
      type:DataTypes.TIME,
      allowNull:false,
    },
    endTime:{ 
        type:DataTypes.TIME, 
        allowNull:false 
    },
    status:{
      type:DataTypes.ENUM("pending", "confirmed", "completed", "cancelled"),
      defaultValue:"pending",
    },
    cancelledAt:{ 
        type:DataTypes.DATE, 
        allowNull:true 
    },
  },
  {
    tableName:"appointments",
    timestamps:true,
    createdAt:"createdAt",
    updatedAt:false,
  },
);

// العميل
User.hasMany(Appointment, {
  foreignKey:{name:"clientId", allowNull:false},
  as:"clientAppointments",
});
Appointment.belongsTo(User, {foreignKey:"clientId", as:"client" })

// مقدم الخدمة
User.hasMany(Appointment, {
  foreignKey: {name:"providerId", allowNull:false},
  as: "providerAppointments",
});
Appointment.belongsTo(User, {foreignKey:"providerId",as:"provider"})

// الخدمة
Service.hasMany(Appointment, {
  foreignKey:{ name:"serviceId", allowNull:false },
  as: "appointments",
});
Appointment.belongsTo(Service, {foreignKey:"serviceId", as:"service" })

// (cancelledBy)
Appointment.belongsTo(User, {foreignKey:"cancelledBy", as:"canceller" })

export default Appointment

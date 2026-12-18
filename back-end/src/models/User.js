import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const User = sequelize.define(
  "User",
  {
    userId:{ 
      type:DataTypes.INTEGER, 
      primaryKey:true, 
      autoIncrement:true 
    },
    fullName:{ 
      type:DataTypes.STRING(100), 
      allowNull:false 
    },
    email:{ 
      type:DataTypes.STRING(150), 
      allowNull:false, 
      unique:true 
    },
    phone:{ 
      type:DataTypes.STRING(20) 
    },
    passwordHash:{ 
      type:DataTypes.STRING(255), 
      allowNull:false 
    },
    role:{
      type: DataTypes.ENUM("client", "provider"),
      defaultValue:"client",
    },
    isActive: {type: DataTypes.BOOLEAN,
      defaultValue:true
    },
    businessName:{
      type:DataTypes.STRING(150),
      allowNull:true,
    },
  },
  {
    tableName:"users",
    timestamps:true,
    createdAt:"createdAt",
    updatedAt:false,
  },
)

export default User
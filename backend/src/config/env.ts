import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/part_time_pathways",
  jwtSecret: process.env.JWT_SECRET || "development_secret_change_me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  commissionPercentage: Number(process.env.COMMISSION_PERCENTAGE || 10),
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET || "development_refresh_secret_change_me",
  refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "30d",
  appBaseUrl: process.env.APP_BASE_URL || "http://localhost:5000",
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
  cloudinaryUploadPreset: process.env.CLOUDINARY_UPLOAD_PRESET || "",
  storageProvider: process.env.STORAGE_PROVIDER || "LOCAL_DEMO"
};

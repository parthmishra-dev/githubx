// config/aws-config.js

const AWS = require("aws-sdk");
require("dotenv").config();

/* AWS SDK CONFIG */
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

/* S3 INSTANCE */
const s3 = new AWS.S3({
  apiVersion: "2006-03-01",
});

/* BUCKET NAME */
const S3_BUCKET = process.env.AWS_BUCKET_NAME;

/* HELPER: CHECK CONFIG */
if (
  !process.env.AWS_ACCESS_KEY_ID ||
  !process.env.AWS_SECRET_ACCESS_KEY ||
  !process.env.AWS_REGION ||
  !process.env.AWS_BUCKET_NAME
) {
  console.warn("⚠️ AWS environment variables missing.");
}

module.exports = {
  s3,
  S3_BUCKET,
};
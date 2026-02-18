const multer = require("multer");
const { GridFsStorage } = require("multer-gridfs-storage");

const createReceiptUpload = () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing");
  }

  const storage = new GridFsStorage({
    url: process.env.MONGO_URI,
    file: (req, file) => {
      return {
        filename: `${Date.now()}-${file.originalname}`,
        bucketName: "receipts",
        contentType: file.mimetype
      };
    }
  });

  return multer({ storage });
};

module.exports = { createReceiptUpload };

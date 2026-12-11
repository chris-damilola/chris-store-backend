import cloudinary from "../config/cloudinary.js";
import Business from "../models/business.js";
import { Readable } from "stream";

export const uploadProductImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an aimge to upload.",
      });
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "business-store/products",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);

          return res.status(500).json({
            success: false,
            message: "Image upload failed.",
          });
        }

        return res.status(201).json({
          success: true,
          message: "Product image uploaded successfully.",
          data: {
            url: result.secure_url,
            publicId: result.public_id,
          },
        });
      },
    );

    uploadStream.end(req.file.buffer);
  } catch (error) {
    console.error("Image upload error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Image upload failed.",
    });
  }
};

export const uploadBusinessLogo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a logo to upload.",
      });
    }

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "business-store/business",
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        },
      );

      Readable.from([req.file.buffer]).pipe(uploadStream);
    });

    const business = await Business.findOneAndUpdate(
      {},
      {
        logo: {
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business settings not found. Create them first.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Business logo uploaded successfully.",
      data: {
        logo: business.logo,
      },
    });
  } catch (error) {
    console.error("Business logo upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload business logo.",
    });
  }
};

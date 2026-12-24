import multer from "multer";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileTypeFromBuffer } from "file-type";
import { BadRequestException } from "../../../common/exceptions/error.exception.js";

const UPLOAD_DIR = "assets";

export const fileValidation = {
  images: ["image/jpeg", "image/png"],
  files: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
};

export const localFileUpload = ({ maxFileSize = 5 } = {}) => {
  return multer({
    // memoryStorage is what makes file.buffer available in processFile
    storage: multer.memoryStorage(),
    limits: { fileSize: maxFileSize * 1024 * 1024 },
    // First check: the type the client claims (can be faked)
    // fileFilter: (req, file, cb) => {
    //   if (!validation.includes(file.mimetype)) {
    //     return cb(new Error("invalid file type", { cause: { status: 400 } }));
    //   }
    //   cb(null, true);
    // },
  });
};

// Second check: the real type, read from the file's bytes
export const processFile = async ({ customPath = "general", file, validation = [] }) => {
  let type = await fileTypeFromBuffer(file.buffer);

  // Old .doc files are detected as a generic "x-cfb" container
  if (type?.mime === "application/x-cfb" && file.mimetype === "application/msword") {
    type = { mime: "application/msword", ext: "doc" };
  }

  if (!type || !validation.includes(type.mime)) {
    BadRequestException({ message: "invalid file type" }); // throws
  }

  const fileName = `${randomUUID()}.${type.ext}`; // no leading slash
  const folder = resolve(UPLOAD_DIR, customPath);

  await mkdir(folder, { recursive: true });
  await writeFile(resolve(folder, fileName), file.buffer);

  file.finalPath = `${UPLOAD_DIR}/${customPath}/${fileName}`;
  return file;
};

export const processMulterUpload = async ({ req, customPath, validation = [] }) => {
  // supports single(), array() and fields()
  const files = req.file ? [req.file] : Object.values(req.files ?? {}).flat();

  const assets = [];
  for (const file of files) {
    const uploadedFile = await processFile({ customPath, file, validation });
    assets.push(uploadedFile.finalPath);
  }

  req.assets = assets;
};


// import multer from "multer";
// import { randomUUID } from "node:crypto";
// import { resolve } from "node:path";
// import { BadRequestException } from "../../../common/exceptions/error.exception.js";
// import { readFile, writeFile } from "node:fs/promises";
// import { fileTypeFromBuffer } from "file-type";
// export const fileValidation = {
//   images: ["image/jpeg", "image/png", "image/jpg"],
//   files: [
//     "application/pdf",
//     "application/msword",
//     "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//   ],
// };
// export const localFileUpload = ({ maxFileSize = 5, validation = [] } = {}) => {
//   const storage = multer.diskStorage({
//     destination: function (req, file, cb) {
//       cb(null, "./assets");
//     },
//     filename: function (req, file, cb) {
//       cb(null, randomUUID() + file.originalname);
//     },
//   });

//   function fileFilter(req, file, cb) {
//     if (validation.includes(file.mimetype)) {
//       cb(null, true);
//     } else {
//       cb(new Error("invalid file type", { cause: { status: 400 } }), false);
//     }
//   }
//   return multer({
//     storage,
//     fileFilter,
//     limits: {
//       fileSize: 1024 * 1024 * maxFileSize,
//     },
//   });
// };

// export const processFile =async ({file, validation = [] }) => {

//     const result = await fileTypeFromBuffer(file?.buffer);
//     if (!result || !validation.includes(result.mime)) {
//     throw BadRequestException("invalid file type", { cause: { status: 400 } });
//     }
//     else{
//          const uniqueFilePath =`assets/${randomUUID()}.${result.ext}`
//           await writeFile(resolve(`./${uniqueFilePath}`), file?.buffer);
//           file.finalPath = uniqueFilePath;
//           return file;
//     }
  
 
// };
// export const processMulterUpload = ({ validation = [] }) => {
//   return async (req, res, next) => {
//     if(req.file){
//        await processFile({ file: req.file, validation }); 
//     }
//              next();
//   };
// };



// export const processFile = ({ validation = [] }) => {
//   return async (req, res, next) => {
//     const filePath = resolve(`${req.file?.path}`);
//     const fileBuffer = await readFile(filePath);
//     const result = await fileTypeFromBuffer(fileBuffer);
//     if (!result || !validation.includes(result.mime)) {
//         await unlink(filePath);
//         return next(new Error("invalid file type", { cause: { status: 400 } }));
//     }
//     next();
//   };
// };

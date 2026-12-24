import multer from 'multer';

export function memberPhoto(maxMB) {
  const receive = multer({ storage: multer.memoryStorage(), limits: {
    fileSize: maxMB * 1024 * 1024, files: 1, fields: 40, parts: 42, fieldSize: 4096, fieldNameSize: 64
  } }).single('image');
  return (req, res, next) => {
    receive(req, res, error => {
      if (!error) {
        if (Object.values(req.body || {}).some(value => value && typeof value === 'object')) {
          return res.status(400).json({ success: false, message: 'Use one value per field.' });
        }
        return next();
      }
      const tooLarge = error.code === 'LIMIT_FILE_SIZE';
      const message = tooLarge ? 'Choose a profile photo up to ' + maxMB + ' MB.' : 'Could not read the profile photo.';
      return res.status(tooLarge ? 413 : 400).json({ success: false, field: 'image', message });
    });
  };
}

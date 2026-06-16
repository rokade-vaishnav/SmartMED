// records
const express = require('express');
const { protect } = require('../middleware/auth');
const rc = require('../controllers/recordController');
const rr = express.Router();
rr.use(protect);
rr.post('/', rc.upload.single('file'), rc.uploadRecord);
rr.get('/', rc.getRecords);
rr.delete('/:id', rc.deleteRecord);
module.exports = rr;

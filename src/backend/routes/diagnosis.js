const express = require('express');
const router = express.Router();
const diagnosisController = require('../controllers/diagnosisController');

router.post('/', diagnosisController.createDiagnosis);

module.exports = router;
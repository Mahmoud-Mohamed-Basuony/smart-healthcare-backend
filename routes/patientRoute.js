const express = require("express")
const patientController = require("../controllers/patientController");
const authController = require("../controllers/authController")
const Patient = require("../models/patientModel")

const router = express.Router()

router.post("/signup", authController.signup(Patient))
router.post('/login', authController.login(Patient));
router.patch("/updatePassword", authController.protect, authController.authorization1("patient", 'admin'), authController.updatePassword)



router
  .route("/me")
  .get(authController.protect, authController.authorization1("patient", 'admin'), patientController.getMe)
  .patch(authController.protect, authController.authorization1("patient"), patientController.updateMe)
  .delete(authController.protect, authController.authorization1("patient"), patientController.deletMe);

router
    .route("/")
    .get(authController.protect, authController.authorization1("admin"), patientController.getAllPatients)
   

    router
    .route("/active/:id").patch(authController.protect, authController.authorization1("admin"), patientController.active)


router
    .route("/:id")
    .get(authController.protect, authController.authorization1("doctor", "admin"), patientController.getPatientById)
    .delete(authController.protect, authController.authorization1("admin"), patientController.deletPatient)
    .patch(authController.protect, authController.authorization1("admin"), patientController.updatePatient)

module.exports = router 
const express = require("express")
const doctorController = require("../controllers/doctorController")
const authController = require("../controllers/authController")
const Doctor = require("../models/doctorModel")
const router = express.Router()

router.post("/signup", authController.signup(Doctor))
router.post("/login", authController.login(Doctor))
router.patch("/updatePassword", authController.protect, authController.authorization1('doctor'), authController.updatePassword)


router
    .route("/me")
    .get(authController.protect, authController.authorization1("doctor"), doctorController.getMe)
    .patch(authController.protect, authController.authorization1("doctor"), doctorController.updateMe)
    .delete(authController.protect, authController.authorization1("doctor"), doctorController.deleteMe)



router
    .route("/")
    .get(doctorController.getAllDoctor)
    .post(
    authController.protect,
    authController.authorization1('admin'),
    doctorController.createDoctor
  );

router.get(
    '/admin/all',
    authController.protect,
    authController.authorization1('admin'),
    doctorController.getAllDoctor
);

router
    .route("/active/:id").patch(authController.protect, authController.authorization1("admin"), doctorController.active)
router.patch(
    '/:id/approval-status',
    authController.protect,
    authController.authorization1('admin'),
    doctorController.updateDoctorApprovalStatus
);


router
    .route("/:id")
    .get(doctorController.getDoctorById)
    .delete(authController.protect, authController.authorization1("admin"), doctorController.deletDoctor)
    .patch(authController.protect, authController.authorization1("admin"), doctorController.updateDoctor)

module.exports = router
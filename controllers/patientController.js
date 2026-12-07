const Patient = require("../models/patientModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError")
const filterObject = require("../utils/filterObject")
const handlerFactory = require("./handlerFactory")


exports.active = handlerFactory.active(Patient)

exports.getMe = handlerFactory.getMe()

exports.deletMe = handlerFactory.deletMe(Patient, { isActive: false })

const updateMeFields = ["name", "email", "phone", "dob", "gender", "bloodType", "allergies", "chronicDiseases", "image"]
exports.updateMe = handlerFactory.updateMe(Patient, updateMeFields )

const fields = [ 'name', 'email', 'phone', 'dob', 'gender', 'bloodType', 'isActive']
exports.updatePatient = handlerFactory.updateOne(Patient, fields, '+isActive -allergies -chronicDiseases')

exports.deletPatient = handlerFactory.deletOne(Patient)

exports.getAllPatients = handlerFactory.getAll(Patient, {isActive: true}, {role: "patient"}, '+isActive -allergies -chronicDiseases')

exports.getPatientById = handlerFactory.getOne(Patient, {}, "+isActive")


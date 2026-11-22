const Doctor = require("../models/doctorModel");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync")

exports.createDoctor = catchAsync(async (req, res, next) => {

    const doctor = await Doctor.create(req.body);
    res.status(201).json({
        status: 'success',
        data: {
            doctor
        }
    })

})


exports.deletDoctor = catchAsync(async (req, res, next) => {

    const doctor = await Doctor.findByIdAndDelete(req.params.id);

    if (!doctor) {
        return next(new AppError('No doctor found with that ID', 404))
    }
    res.status(200).json({
        status: 'success',
        data: null
    })


})


exports.updateDoctor = catchAsync(async (req, res, next) => {

    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    if (!doctor) {
        return next(new AppError('No doctor found with that ID', 404))
    }

    res.status(200).json({
        status: 'success',
        data: {
            doctor
        }
    })


})


exports.getAllDoctor = catchAsync(async (req, res, next) => {

    const doctor = await Doctor.find();

    res.status(200).json({
        status: 'success',
        length: doctor.length,
        data: {
            doctor
        }
    })


})


exports.getDoctorById = catchAsync(async (req, res, next) => {

    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
        return next(new AppError('No doctor found with that ID', 404))
    }
    
    res.status(200).json({
        status: 'success',
        data: {
            doctor
        }
    })


})
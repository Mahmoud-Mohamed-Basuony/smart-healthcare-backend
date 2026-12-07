const Doctor = require("../models/doctorModel");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync")
const APIFeatures = require('../utils/apiFeatures');
const filterObject = require("../utils/filterObject")
const handlerFactory = require("./handlerFactory")


exports.createDoctor = catchAsync(async (req, res, next) => {
    const filter = filterObject(
        req.body,
        'name', 'email', 'password', 'passwordConfirm', 'phone',
        'image', 'speciality', 'degree', 'experience', 'about',
        'fees', 'clinicAddress', 'workingSchedule'
    );

    const doctor = await Doctor.create({
        ...filter,
        approvalStatus: 'approved',
        available: true,
        role: 'doctor',
    });

    doctor.password = undefined;

    res.status(201).json({
        status: 'success',
        data: { doctor },
    });
});



exports.updateDoctorApprovalStatus = catchAsync(async (req, res, next) => {
    const { approvalStatus } = req.body;
    const allowedStatuses = ['pending', 'approved', 'rejected'];

    if (!approvalStatus || !allowedStatuses.includes(approvalStatus)) {
        return next(
            new AppError('Please provide a valid approvalStatus: pending, approved, or rejected', 400)
        );
    }

    const updateData = { approvalStatus };
    if (approvalStatus === 'approved') updateData.available = true;
    if (approvalStatus === 'rejected' || approvalStatus === 'pending') updateData.available = false;

    const doctor = await Doctor.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
            new: true,
            runValidators: true,
            includeActive: true,
        }
    );

    if (!doctor) {
        return next(new AppError('No doctor found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            doctor,
        },
    });
});



exports.active = handlerFactory.active(Doctor)



exports.getMe = handlerFactory.getMe()



const updateMeFields = ["name", "email", "phone", "image", "speciality", "degree", "experience", "about", "fees", "clinicAddress", "available", "workingSchedule"]
exports.updateMe = handlerFactory.updateMe(Doctor, updateMeFields)

exports.deleteMe = handlerFactory.deletMe(Doctor, { isActive: false, available: false })

exports.deletDoctor = handlerFactory.deletOne(Doctor)



const fields = ['name', 'email', 'phone', 'image', 'speciality', 'degree',
    'experience', 'about', 'fees', 'clinicAddress',
    'workingSchedule', 'approvalStatus', 'available', 'isActive']
exports.updateDoctor = handlerFactory.updateOne(Doctor, fields, "+isActive")


exports.getAllDoctor = handlerFactory.getAll(Doctor, { approvalStatus: 'approved', isActive: true }, {}, '+isActive')


exports.getDoctorById = handlerFactory.getOne(Doctor, {
    available: true, approvalStatus: 'approved',
    isActive: true,
})


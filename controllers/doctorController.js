const Doctor = require("../models/doctorModel");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync")
const APIFeatures = require('../utils/apiFeatures');
const jwt = require("jsonwebtoken")

const signToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN
    })
}

const createSendToken = (doctor, statusCode, res) => {
    const token = signToken(doctor._id, doctor.role)

    const cookieOptions = {
        expires: new Date(
            Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000
        ),
        httpOnly: true
    };
    if (process.env.NODE_ENV === 'production') cookieOptions.secure = true;

    res.cookie('jwt', token, cookieOptions);


    doctor.password = undefined;

    res.status(statusCode).json({
        status: "success",
        token,
        data: {
            doctor
        }
    })
}

const filterObj = (obj, ...allowedFields) => {
    const newObj = {}
    Object.keys(obj).forEach(ele => {
        if (allowedFields.includes(ele)) newObj[ele] = obj[ele]
    })
    return newObj
}

exports.signup = catchAsync(async (req, res, next) => {
    const { name, password, passwordConfirm, email } = req.body
    const doctor = await Doctor.create({ name, password, passwordConfirm, email })
    createSendToken(doctor, 201, res)
})

exports.deleteMe = catchAsync(async (req, res, next) => {
    const doctor = await Doctor.findByIdAndUpdate(req.user.id, { isActive: false })

    if (!doctor) {
        return next(new AppError('No doctor found with that ID', 404))
    }

    res.status(200).json({
        status: 'success',
        data: null
    })

})

exports.active = catchAsync(async (req, res, next) => {
    const user = await Doctor.findById(req.params.id).setOptions({ includeActive: true }).select("+isActive")
    if (!user) {
        return next(new AppError('No user found with that ID', 404));
    }
    user.isActive = !user.isActive;
    await user.save();
    res.status(200).json({
        status: "success",
        data: { isActive: user.isActive }
    });
})

exports.getMe = catchAsync(async (req, res, next) => {
    res.status(200).json({
        status: "success",
        data: {
            user: req.user
        }
    })
})



exports.updateMe = catchAsync(async (req, res, next) => {
    if (req.body.password || req.body.passwordConfirm) {
        return next(
            new AppError(
                'This route is not for password updates. Please use /updateMyPassword.',
                400
            )
        );
    }
    const filter = filterObj(req.body, "name", "email", "phone", "image", "speciality",
        "degree", "experience", "about", "fees", "clinicAddress", "available", "workingSchedule")
    const doctor = await Doctor.findByIdAndUpdate(req.user.id, filter, {
        new: true,
        runValidators: true
    });

    if (!doctor) {
        return next(new AppError('No patient found with that ID', 404))
    }

    res.status(200).json({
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

exports.updateDoctorApprovalStatus = catchAsync(async (req, res, next) => {
    const { approvalStatus } = req.body;
    const allowedStatuses = ['pending', 'approved', 'rejected'];

    if (!approvalStatus || !allowedStatuses.includes(approvalStatus)) {
        return next(
            new AppError('Please provide a valid approvalStatus: pending, approved, or rejected', 400)
        );
    }

    const doctor = await Doctor.findByIdAndUpdate(
        req.params.id,
        { approvalStatus },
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


exports.getAllDoctor = catchAsync(async (req, res, next) => {
    let baseQuery;

    if (req.user && req.user.role === 'admin') {
        baseQuery = Doctor.find().setOptions({ includeActive: true }).select('+isActive');
    } else {
        baseQuery = Doctor.find({ approvalStatus: 'approved' });
    }

    const features = new APIFeatures(baseQuery, req.query)
        .filter()
        .search()
        .sort()
        .limitFields()
        .paginate();

    const doctors = await features.query;

    res.status(200).json({
        status: 'success',
        results: doctors.length,
        data: {
            doctors,
        },
    });
});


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
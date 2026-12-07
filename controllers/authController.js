const Patient = require("../models/patientModel");
const Doctor = require("../models/doctorModel")
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError")
const filterObject = require("../utils/filterObject")
const { promisify } = require("util")
const jwt = require("jsonwebtoken")

const signToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN
    })

}

const createSendToken = (user, statusCode, res) => {
    const token = signToken(user._id, user.role);
    const cookieOptions = {
        expires: new Date(
            Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000
        ),
        httpOnly: true
    };
    if (process.env.NODE_ENV === 'production') cookieOptions.secure = true;

    res.cookie('jwt', token, cookieOptions);


    user.password = undefined;

    res.status(statusCode).json({
        status: 'success',
        token,
        data: {
            user
        }
    });
};


exports.signup = (Model) => catchAsync(async (req, res, next) => {

    let filter
    if (Model === Patient) {
        filter = filterObject(req.body, "name", "phone", "password", "passwordConfirm", "dob", "gender", "email", "bloodType")
    } else {
        filter = filterObject(req.body, "name", "phone", "password", "passwordConfirm", "email", "speciality", "degree", "experience", "about", "fees", "clinicAddress")
    }

    const doc = await Model.create(filter);

    if (Model === Doctor) {
        doc.password = undefined;
        return res.status(201).json({
            status: 'success',
            message: 'Registration submitted. Pending admin approval.',
            data: { user: doc },
        });
    }


    createSendToken(doc, 201, res)

})


exports.login = (Model) => {
    return catchAsync(async (req, res, next) => {
        const { password, email } = req.body
        if (!password || !email) {
            return next(new AppError('Please provide email and password!', 400));
        }

        const user = await Model.findOne({ email }).select('+password +isActive')

        if (!user || !(await user.correctPassword(password, user.password))) {
            return next(new AppError('Incorrect email or password', 401));
        }

        if (user.isActive === false) {
            return next(new AppError('Account suspended by Admin (isActive: false)', 403));
        }

        if (Model === Doctor && user.approvalStatus !== 'approved') {
            return next(
                new AppError(
                    `Access denied: Account status is ${user.approvalStatus}. Admin approval required.`,
                    403
                )
            );
        }

        createSendToken(user, 200, res)
    })
}


exports.updatePassword = catchAsync(async (req, res, next) => {

    if (!req.body.passwordCurrent || !req.body.password || !req.body.passwordConfirm) {
        return next(
            new AppError('Please provide current password, new password, and confirmation.', 400)
        );
    }

    let user

    if (req.user.role === "patient" || req.user.role === "admin") {
        user = await Patient.findById(req.user.id).select('+password');
    } else {
        user = await Doctor.findById(req.user.id).select('+password');
    }

    if (!user || !(await user.correctPassword(req.body.passwordCurrent, user.password))) {
        return next(new AppError('Your current password is wrong.', 401));
    }


    user.password = req.body.password;
    user.passwordConfirm = req.body.passwordConfirm;
    await user.save();



    createSendToken(user, 200, res);
});


exports.protect = catchAsync(async (req, res, next) => {

    let token, user
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1]
    }
    if (!token) {
        return next(new AppError('You are not logged in! Please log in to get access.', 401))
    }

    const decode = await promisify(jwt.verify)(token, process.env.JWT_SECRET)
    console.log(decode)

    if (decode.role === "patient" || decode.role === "admin") {
        user = await Patient.findById(decode.id).select("+isActive")
    }
    else {
        user = await Doctor.findById(decode.id).select("+isActive")
    }


    if (!user) {
        return next(new AppError('The user belonging to this token does no longer exist.', 401))
    }


    if (user.isActive === false) {
        return next(new AppError('This account has been suspended.', 403));
    }
    if (decode.role === 'doctor' && user.approvalStatus !== 'approved') {
        return next(new AppError('Doctor account is not approved.', 403));
    }

    if (user.changedPasswordAfter(decode.iat)) {
        return next(new AppError('User recently changed password! Please log in again.', 401))
    }

    req.user = user
    next()
})

exports.authorization1 = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return next(new AppError('You do not have permission to perform this action', 403))
        }
        next()
    }
}
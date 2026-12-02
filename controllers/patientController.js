const Patient = require("../models/patientModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError")


const filterObj = (obj, ...allowedFields) => {
    const newObj = {}
    Object.keys(obj).forEach(ele => {
        if (allowedFields.includes(ele)) newObj[ele] = obj[ele]
    })
    return newObj
}

exports.active = catchAsync(async (req, res, next) => {
    const user = await Patient.findById(req.params.id).setOptions({ includeActive: true }).select("+isActive")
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


exports.updateMe = catchAsync(async (req, res, next) => {
    if (req.body.password || req.body.passwordConfirm) {
        return next(
            new AppError(
                'This route is not for password updates. Please use /updateMyPassword.',
                400
            )
        );
    }
    const filter = filterObj(req.body, "name", "email", "phone", "dob", "gender", "bloodType", "allergies", "chronicDiseases")
    const patient = await Patient.findByIdAndUpdate(req.user.id, filter, {
        new: true,
        runValidators: true
    });

    if (!patient) {
        return next(new AppError('No patient found with that ID', 404))
    }

    res.status(200).json({
        status: 'success',
        data: {
            patient
        }
    })

})


exports.updatePatient = catchAsync(async (req, res, next) => {

    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    if (!patient) {
        return next(new AppError('No patient found with that ID', 404))
    }

    res.status(200).json({
        status: 'success',
        data: {
            patient
        }
    })


})



exports.deletPatient = catchAsync(async (req, res, next) => {

    const patient = await Patient.findByIdAndDelete(req.params.id);

    if (!patient) {
        return next(new AppError('No patient found with that ID', 404))
    }
    res.status(200).json({
        status: 'success',
        data: null
    })


})


exports.getMe = catchAsync(async (req, res, next) => {
    res.status(200).json({
        status: "success",
        data: {
            user: req.user
        }
    })
})

exports.deletMe = catchAsync(async (req, res, next) => {

    const patient = await Patient.findByIdAndUpdate(req.user.id, { isActive: false });

    if (!patient) {
        return next(new AppError('No patient found with that ID', 404))
    }

    res.status(200).json({
        status: 'success',
        data: null
    })

})


exports.getAllPatients = catchAsync(async (req, res, next) => {
  let query = Patient.find();

  if (req.user && req.user.role === 'admin') {
    query = query.setOptions({ includeActive: true }).select('+isActive');
  }

  const patient = await query;

  res.status(200).json({
    status: 'success',
    length: patient.length,
    data: {
      patient,
    },
  });
});


exports.getPatientById = catchAsync(async (req, res, next) => {

    const patient = await Patient.findById(req.params.id);

    if (!patient) {
        return next(new AppError('No patient found with that ID', 404))
    }

    res.status(200).json({
        status: 'success',
        data: {
            patient
        }
    })

})
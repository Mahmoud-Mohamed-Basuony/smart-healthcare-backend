const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const APIFeatures = require('../utils/apiFeatures');
const filterObject = require('../utils/filterObject');
const Doctor = require('../models/doctorModel');




exports.getMe = _ =>
    catchAsync(async (req, res, next) => {
        res.status(200).json({
            status: "success",
            data: {
                user: req.user
            }
        })
    })

exports.updateMe = (Model, fields = []) =>
    catchAsync(async (req, res, next) => {
        if (req.body.password || req.body.passwordConfirm) {
            return next(
                new AppError(
                    'This route is not for password updates. Please use /updateMyPassword.',
                    400
                )
            );
        }
        const filter = filterObject(req.body, ...fields)
        const doc = await Model.findByIdAndUpdate(req.user.id, filter, {
            new: true,
            runValidators: true
        });

        if (!doc) {
            return next(new AppError('No doc found with that ID', 404))
        }

        res.status(200).json({
            status: 'success',
            data: {
                doc
            }
        })

    })



exports.deletMe = (Model, update = {}) =>
    catchAsync(async (req, res, next) => {

        const doc = await Model.findByIdAndUpdate(req.user.id, update);

        if (!doc) {
            return next(new AppError('No doc found with that ID', 404))
        }

        res.status(200).json({
            status: 'success',
            data: null
        })

    })




exports.active = (Model) =>
    catchAsync(async (req, res, next) => {
        const doc = await Model.findById(req.params.id).select("+isActive")
        if (!doc) {
            return next(new AppError('No doc found with that ID', 404));
        }
        doc.isActive = !doc.isActive;
        await doc.save({ validateModifiedOnly: true });
        res.status(200).json({
            status: "success",
            data: { isActive: doc.isActive }
        });
    })


exports.deletOne = (Model) =>
    catchAsync(async (req, res, next) => {

        const doc = await Model.findByIdAndDelete(req.params.id);

        if (!doc) {
            return next(new AppError('No doc found with that ID', 404))
        }
        res.status(200).json({
            status: 'success',
            data: null
        })


    })


exports.getOne = (Model, searchBy = {}, select = "") =>
    catchAsync(async (req, res, next) => {

        const doc = await Model.findOne({
            _id: req.params.id,
            ...searchBy
        }).select(select);

        if (!doc) {
            return next(new AppError('No doc found with that ID', 404))
        }

        res.status(200).json({
            status: 'success',
            data: {
                doc
            }
        })


    })

exports.getAll = (Model, searchBy = {}, adminSearchBy = {}, select = "") =>
    catchAsync(async (req, res, next) => {
        let baseQuery;

        if (req.user && req.user.role === 'admin') {
            baseQuery = Model.find(adminSearchBy).select(select);
        } else {
            baseQuery = Model.find(searchBy);
        }

        const features = new APIFeatures(baseQuery, req.query)
            .filter()
            .search()
            .sort()
            .limitFields()
            .paginate();

        const doc = await features.query;

        res.status(200).json({
            status: 'success',
            results: doc.length,
            data: {
                doc,
            },
        });
    });

exports.updateOne = (Model, fields = [], select = "") =>
    catchAsync(async (req, res, next) => {


        const filter = filterObject(
            req.body, ...fields);

        if (Model === Doctor) {

            if (filter.approvalStatus === 'rejected' || filter.approvalStatus === 'pending') {
                filter.available = false;
            }
        }
        const doc = await Model.findByIdAndUpdate(req.params.id, filter, {
            new: true,
            runValidators: true
        }).select(select);

        if (!doc) {
            return next(new AppError('No doc found with that ID', 404))
        }

        res.status(200).json({
            status: 'success',
            data: {
                doc
            }
        })


    })



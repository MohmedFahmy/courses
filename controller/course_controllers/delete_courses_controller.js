const Course = require('../../models/course_model');
const http_status_text = require('../../utils/http_status_text');
const asyncWrapper = require('../../middlewares/async_wrapper');
const app_errors = require('../../utils/app_errors');

const deleteCourse = asyncWrapper(
    async (req, res, next) => {
        const result = await Course.deleteOne({_id: req.params.id});

        if (result.deletedCount === 0) {
            return next(app_errors.createError('Course not found', 404, http_status_text.FAILED));
        }

        res.status(200).json({status: http_status_text.SUCCESS, message: 'Course deleted successfully', data: null});
    }
);

module.exports = {
    deleteCourse
};

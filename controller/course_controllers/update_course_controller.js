const Course = require('../../models/course_model');
const http_status_text = require('../../utils/http_status_text');
const asyncWrapper = require('../../middlewares/async_wrapper');
const app_errors = require('../../utils/app_errors');


const updateCourse = asyncWrapper(
    async (req, res, next) => {
        const course = await Course.updateOne({_id: req.params.id}, { $set: {...req.body} });

        if (course.matchedCount === 0) {
            return next(app_errors.createError('Course not found', 404, http_status_text.FAILED));
        }

        return res.status(200).json({
            status: http_status_text.SUCCESS,
            message: 'Course updated successfully',
            data: { course: course }
        });
    }
);

module.exports = {
    updateCourse
};

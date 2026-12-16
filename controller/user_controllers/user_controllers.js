const asyncWrapper = require('../../middlewares/async_wrapper');
const User = require('../../models/user_model');
const http_status_text = require('../../utils/http_status_text');
const app_errors = require('../../utils/app_errors');
const userRoles = require('../../utils/roles');
const bcrypt = require('bcryptjs');
const generateJWT = require('../../utils/generatJWT');

// Shape returned to the client. The password hash must never leave the server.
const toPublicUser = (user) => ({
    _id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    token: user.token
});


const getAllUsers =asyncWrapper(
  async (req, res) => {
  const query = req.query;
  const limit =query.limit || 10;
  const page =query.page || 1;
  const skip = (page - 1) * limit;
 const users = await User.find({},{"__v": false,"password": false}).limit(limit).skip(skip);
    res.json({status: http_status_text.SUCCESS, msg: 'Users retrieved successfully', data: {users: users},});
  
}
);



const register = asyncWrapper(async (req, res, next) => {
    // role is deliberately not read from the body: public registration always creates a STUDENT.
    const { firstName, lastName, email, password } = req.body;
    const oldUser = await User.findOne({ email: email });
    if (oldUser) {
        const error = app_errors.createError('User already exists. Please login.', 409, http_status_text.FAILED);
        return next(error);
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);


    const newUser = new User({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        role: userRoles.STUDENT,
        avatar: req.file ? req.file.filename : undefined
    });
    const token = await generateJWT({ userId: newUser._id, email: newUser.email , role: newUser.role });
    newUser.token = token;
    await newUser.save();
    return res.status(201).json({ status: http_status_text.SUCCESS, message: 'User registered successfully', data: { user: toPublicUser(newUser) } });
});

const login = asyncWrapper(async (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) {
        const error = app_errors.createError('email and password are required', 400, http_status_text.FAILED);
        return next(error);
    }
    // One message and one status for both failures, so the endpoint cannot be used to
    // find out which emails are registered.
    const invalidCredentials = () => app_errors.createError('Invalid email or password', 401, http_status_text.FAILED);

    const user = await User.findOne({ email: email });
    if (!user) {
        return next(invalidCredentials());
    }
    const matchPassword = await bcrypt.compare(password, user.password);
    if (!matchPassword) {
        return next(invalidCredentials());
    }
    const token = await generateJWT({ userId: user._id, email: user.email , role: user.role });
    return res.status(200).json({ status: http_status_text.SUCCESS, message: 'Logged in successfully', data: { token: token } });
});

module.exports = {
    getAllUsers,    
    register,
    login
};

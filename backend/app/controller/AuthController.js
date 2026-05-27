const jwt = require('jsonwebtoken')
const User = require('../models/user')
const httpStatusCode = require('../utils/httpStatusCode')

const generateAccessToken = (user) => {
    return jwt.sign(
        { id: user._id, email: user.email, name: user.name },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: '1d' }
    )
}

const generateRefreshToken = (user) => {
    return jwt.sign(
        { id: user._id },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: '15d' }
    )
}

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body

        if (!name || !email || !password) {
            return res.status(httpStatusCode.BAD_REQUEST).json({ message: 'All fields are required' })
        }

        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(httpStatusCode.BAD_REQUEST).json({ message: 'Email already registered' })
        }

        const user = new User({ name, email, password })
        await user.save()

        const accessToken = generateAccessToken(user)
        const refreshToken = generateRefreshToken(user)

        user.refreshToken = refreshToken
        await user.save()

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 24 * 60 * 60 * 1000
        })

        req.session.user = { id: user._id, name: user.name, email: user.email }

        res.status(httpStatusCode.CREATED).json({
            message: 'User registered successfully',
            accessToken,
            user: { id: user._id, name: user.name, email: user.email }
        })
    } catch (err) {
        res.status(httpStatusCode.SERVER_ERROR).json({ message: err.message })
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(httpStatusCode.BAD_REQUEST).json({ message: 'Email and password are required' })
        }

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(httpStatusCode.UNAUTHORIZED).json({ message: 'Invalid credentials' })
        }

        const isMatch = await user.comparePassword(password)
        if (!isMatch) {
            return res.status(httpStatusCode.UNAUTHORIZED).json({ message: 'Invalid credentials' })
        }

        const accessToken = generateAccessToken(user)
        const refreshToken = generateRefreshToken(user)

        user.refreshToken = refreshToken
        await user.save()

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 24 * 60 * 60 * 1000
        })

        req.session.user = { id: user._id, name: user.name, email: user.email }

        res.status(httpStatusCode.OK).json({
            message: 'Login successful',
            accessToken,
            user: { id: user._id, name: user.name, email: user.email }
        })
    } catch (err) {
        res.status(httpStatusCode.SERVER_ERROR).json({ message: err.message })
    }
}

const refresh = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken

        if (!refreshToken) {
            return res.status(httpStatusCode.UNAUTHORIZED).json({ message: 'Refresh token required' })
        }

        const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET)
        const user = await User.findById(decoded.id)

        if (!user || user.refreshToken !== refreshToken) {
            return res.status(httpStatusCode.FORBIDDEN).json({ message: 'Invalid refresh token' })
        }

        const newAccessToken = generateAccessToken(user)
        const newRefreshToken = generateRefreshToken(user)

        user.refreshToken = newRefreshToken
        await user.save()

        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 24 * 60 * 60 * 1000
        })

        res.status(httpStatusCode.OK).json({
            accessToken: newAccessToken
        })
    } catch (err) {
        return res.status(httpStatusCode.FORBIDDEN).json({ message: 'Invalid or expired refresh token' })
    }
}

const logout = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken
        if (refreshToken) {
            const user = await User.findOne({ refreshToken })
            if (user) {
                user.refreshToken = null
                await user.save()
            }
        }

        res.clearCookie('refreshToken')
        req.session.destroy((err) => {
            if (err) {
                return res.status(httpStatusCode.SERVER_ERROR).json({ message: 'Logout failed' })
            }
            res.status(httpStatusCode.OK).json({ message: 'Logged out successfully' })
        })
    } catch (err) {
        res.status(httpStatusCode.SERVER_ERROR).json({ message: err.message })
    }
}

module.exports = { register, login, refresh, logout }

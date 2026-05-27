const jwt = require('jsonwebtoken')
const httpStatusCode = require('../utils/httpStatusCode')

const verifyAccessToken = (req, res, next) => {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
        return res.status(httpStatusCode.UNAUTHORIZED).json({ message: 'Access token required' })
    }

    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
        req.user = decoded
        next()
    } catch (err) {
        return res.status(httpStatusCode.FORBIDDEN).json({ message: 'Invalid or expired access token' })
    }
}

module.exports = { verifyAccessToken }

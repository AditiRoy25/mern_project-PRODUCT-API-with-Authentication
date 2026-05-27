
require('dotenv').config()

const express = require('express')
const ejs = require('ejs')
const path = require("path")
const cookieParser = require('cookie-parser')
const session = require('express-session')
const DbConnect = require('./app/config/DbConnect')

const app = express()

DbConnect()

app.set('view engine', 'ejs')
app.set('views', __dirname + '/views')

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(session({
    secret: process.env.SESSION_SECRET || 'mySecretKey',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000
    }
}))

app.use(express.static('public'))
app.use('uploads', express.static(path.join(__dirname, '/uploads')))
app.use('/uploads', express.static('uploads'))

const homeRouter = require('./app/router/homeRoute')
app.use(homeRouter)

const contactRouter = require('./app/router/contactRoute')
app.use(contactRouter)

const authRouter = require('./app/router/authRoute')
app.use('/api/auth', authRouter)

const productApiRoute = require("./app/router/productApiRoute")
app.use('/api', productApiRoute)

app.use((req, res) => {
    res.status(404).send("Route Not Found")
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`server is running on ${PORT}`)
})



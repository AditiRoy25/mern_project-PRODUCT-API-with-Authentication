const express = require("express");
const ContactController = require("../controller/ContactController");

const Router = express.Router();

Router.get("/contact", ContactController.contact);

module.exports = Router;
class ContactController {
  contact(req, res) {
    res.send("Contact Page");
  }
}

module.exports = new ContactController();
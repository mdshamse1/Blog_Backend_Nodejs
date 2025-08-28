const {PORT, CONNECTION_URL, JWT_SECERET,SENDER_EMAIL,EMAIL_PASSWORD} = process.env

module.exports = {
    port: PORT, 
    connectionUrl: CONNECTION_URL, 
    jwtsecret:JWT_SECERET,
    senderEmail:SENDER_EMAIL,
    emailPassword:EMAIL_PASSWORD
}
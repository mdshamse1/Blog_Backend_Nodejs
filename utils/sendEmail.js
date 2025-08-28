const nodemailer = require("nodemailer")
const {senderEmail, emailPassword} = require("../config/keys")

const sendEmail = async({emalTo, subject, code, content}) =>{
    const transmailer = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port:587,
        secure:false,
        auth: {
            user:senderEmail,
            pass:emailPassword
        }
    });
    const message = {
        to:emalTo,
        subject,
        html:`
            <div>
                <h3>Use this below code to ${content}</h3>
                <p><strong>Code : </strong> ${code}</p>
            </div>
        `
    }
    await transmailer.sendMail(message)

}

module.exports = sendEmail
const {validationResult} = require("express-validator")

const validate = (req, res, next) =>{
    const errors = validationResult(req);
    const mapErrors = {};

    if(Object.keys(errors.errors).length == 0){
        next();
    }else{
        errors.errors.map((error) => {
            mapErrors[error.path] = error.msg
        })
        res.status(400).json(mapErrors)
    }
}

module.exports = validate;
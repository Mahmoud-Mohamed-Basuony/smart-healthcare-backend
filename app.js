const cors = require('cors')
const express = require('express') 
const patientRoute = require("./routes/patientRoute")
const doctorRoute = require("./routes/doctorRoute")
const globalErrorHandler = require("./controllers/errorController")
const AppError = require("./utils/appError")


const app = express()

app.use(cors());

app.use(express.json())


app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Smart Healthcare API is running successfully!',
  });
});
 
app.use("/api/v1/patients", patientRoute)
app.use("/api/v1/doctors", doctorRoute)
app.all('/{*splat}', (req, res, next)=>{
  // const err = new Error("123456780")
  // err.status = "fail"
  // err.statusCode = 404
  // next(err)
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404))
})
app.use(globalErrorHandler)
 
module.exports = app ;
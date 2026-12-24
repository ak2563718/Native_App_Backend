import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import user from './routes/user.Route.js'
import task from './routes/task.Route.js'
import profile from './routes/profile.Route.js'
import notification from './routes/notification.Route.js'
import taskReminder from './routes/taskReminder.Route.js'
import { errorMiddleware } from './middlewares/errorMiddleware.js'


const app = express();
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended:false}));
// api route here
app.use('/api', user)
app.use('/api', task)
app.use('/api', profile)
app.use('/api', taskReminder)
app.use('/api', notification)


app.use(errorMiddleware)
const port = process.env.PORT;

app.listen(port,'0.0.0.0',()=>{
    console.log(`server is running at port ${port}`)
})
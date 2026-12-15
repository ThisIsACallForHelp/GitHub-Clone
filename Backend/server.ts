import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mainRouter from "./MainRouter";
import {connectDB} from './DataBase/db_Middle_Man';

dotenv.config();
const port = process.env.PORT || 5000;
const app = express();
app.use(helmet());
app.use(cors({origin: process.env.CLIENT_URL, credentials: true}));
app.use(express.json());
app.use('/api', mainRouter);
connectDB().then(() => {app.listen(port, () => {console.log("started at: " + port)})});



import {Router} from 'express';

const mainRouter = Router();
//POST
mainRouter.post('/auth/register', (req, res) => {res.json({msg: "start msg"});});
mainRouter.post('/auth/login', (req, res) => {res.json({msg: "start msg"});});
mainRouter.post('/repos', (req, res) => {res.json({msg: "start msg"});});
mainRouter.post('/repos/:repoId/snapshots', (req, res) => {res.json({msg: "start msg"});});

//GET
mainRouter.get('/users/me', (req, res) => {res.json({msg: "start msg"});});
mainRouter.get('/repos', (req, res) => {res.json({msg: "start msg"});});
mainRouter.get('/repos/:id', (req, res) => {res.json({msg: "start msg"});});
mainRouter.get('/repos/:repoId/snapshots', (req, res) => {res.json({msg: "start msg"});});
mainRouter.get('/repos/:repoId/restore/:snapshotId', (req, res) => {res.json({msg: "start msg"});});

//DELETE
mainRouter.delete('/repos/:id', (req, res) => {res.json({msg: "start msg"});});

//PATCH
mainRouter.patch('/users/me',(req, res) => {res.json({msg: "start msg"});});
mainRouter.patch('/repos/:id',(req, res) => {res.json({msg: "start msg"});});

export default mainRouter;
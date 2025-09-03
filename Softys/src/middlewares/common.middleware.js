import express from "express";
import cors from "cors";

const commonMiddleware = (app) => {
    app.use(cors());
    app.use(express.json());
    app.use(express.urlencoded({ extended: false }));
};

export default commonMiddleware;
